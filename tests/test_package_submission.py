import hashlib
import json
import os
from pathlib import Path
import resource
import shutil
import subprocess
import tempfile
import unittest
import zipfile

REPOSITORY = Path(__file__).resolve().parents[1]
SCRIPT = REPOSITORY / "scripts" / "package-submission.sh"
SCRATCH = REPOSITORY / ".scratch"

GAME_ID = "package-test-game"
VERSION = "0.1.0"
PACKAGE_NAME = f"{GAME_ID}-{VERSION}"
RANDOM_FILE_BYTES = 600_000
FILE_LIMIT_BYTES = 1_000_000

# 一个没有依赖的小项目，check 把 page/ 复制成 dist/。
# 两个 script 都按真实的方式运行：git archive、npm ci、npm run check、manifest、zip
PACKAGE_JSON = {
    "name": GAME_ID,
    "version": VERSION,
    "private": True,
    "scripts": {"check": "node -e \"require('fs').cpSync('page', 'dist', { recursive: true })\""},
}
PACKAGE_LOCK_JSON = {
    "name": GAME_ID,
    "version": VERSION,
    "lockfileVersion": 3,
    "requires": True,
    "packages": {"": {"name": GAME_ID, "version": VERSION}},
}
SOURCE_FILES = {
    "LICENSE": "Licence text of the test game.\n",
    "package.json": json.dumps(PACKAGE_JSON, indent=2) + "\n",
    "package-lock.json": json.dumps(PACKAGE_LOCK_JSON, indent=2) + "\n",
    "page/index.html": "<!doctype html><title>Package test</title>\n",
    "page/assets/main.js": "document.title = 'started';\n",
    "page/third-party-notices.txt": "This page contains no third-party software.\n",
}


def read_zip(path):
    with zipfile.ZipFile(path) as archive:
        return {name: archive.read(name) for name in archive.namelist() if not name.endswith("/")}


class PackageSubmissionTest(unittest.TestCase):
    def setUp(self):
        SCRATCH.mkdir(exist_ok=True)
        self.temporary = tempfile.TemporaryDirectory(prefix="package-submission-", dir=SCRATCH)
        self.addCleanup(self.temporary.cleanup)
        self.game_folder = Path(self.temporary.name) / "game"
        self.output_root = Path(self.temporary.name) / "output"
        self.submission_folder = self.output_root / "submission" / PACKAGE_NAME
        for name, text in SOURCE_FILES.items():
            path = self.game_folder / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text, encoding="utf-8")
        self.git("init", "--quiet")
        self.commit("Add the test game")

    def git(self, *arguments, **options):
        identity = ("-c", "user.name=Package test", "-c", "user.email=package-test@example.invalid", "-c", "commit.gpgsign=false")
        return subprocess.run(
            ["git", "-C", str(self.game_folder), *identity, *arguments], check=True, capture_output=True, text=True, **options
        ).stdout.strip()

    def commit(self, subject, committer_date=None):
        self.git("add", "--all")
        dates = {"GIT_COMMITTER_DATE": committer_date} if committer_date else {}
        self.git("commit", "--quiet", "--message", subject, env=os.environ | dates)
        # export-development.sh 在仓库的 .scratch/ 里为每个 commit 建立一个 build folder
        build_folder = SCRATCH / f"{PACKAGE_NAME}-{self.git('rev-parse', '--short', 'HEAD')}"
        self.addCleanup(shutil.rmtree, build_folder, ignore_errors=True)

    def package(self, **options):
        return subprocess.run(
            [str(SCRIPT), str(self.game_folder), GAME_ID, str(self.output_root)],
            capture_output=True, text=True, **options
        )

    def test_the_package_holds_the_export_and_the_source_of_one_commit(self):
        result = self.package()
        self.assertEqual(result.returncode, 0, result.stderr)

        export_folder = self.output_root / "development" / GAME_ID / VERSION
        exported = {
            path.relative_to(export_folder).as_posix(): path.read_bytes()
            for path in export_folder.rglob("*")
            if path.is_file()
        }
        self.assertEqual(sorted(exported), ["assets/main.js", "index.html", "third-party-notices.txt"])
        self.assertEqual(read_zip(self.submission_folder / f"{PACKAGE_NAME}-build.zip"), exported)

        source = read_zip(self.submission_folder / f"{PACKAGE_NAME}-source.zip")
        self.assertEqual(
            source, {f"{PACKAGE_NAME}-source/{name}": text.encode() for name, text in SOURCE_FILES.items()}
        )

        manifest = json.loads((self.submission_folder / f"{PACKAGE_NAME}.json").read_text(encoding="utf-8"))
        self.assertEqual(manifest["source_commit"], self.git("rev-parse", "HEAD"))

    def test_one_commit_gives_the_same_package_on_every_run(self):
        packages = []
        for time_zone, umask in (("Asia/Tokyo", 0o022), ("America/New_York", 0o077)):
            self.output_root = Path(self.temporary.name) / time_zone.replace("/", "-")
            result = self.package(env=os.environ | {"TZ": time_zone}, preexec_fn=lambda: os.umask(umask))
            self.assertEqual(result.returncode, 0, result.stderr)
            folder = self.output_root / "submission" / PACKAGE_NAME
            packages.append({path.name: path.read_bytes() for path in folder.iterdir()})
            # export-development.sh 拒绝已经存在的 build folder，第二次运行因此从头 build
            shutil.rmtree(SCRATCH / f"{PACKAGE_NAME}-{self.git('rev-parse', '--short', 'HEAD')}")
        first, second = packages
        self.assertEqual(sorted(first), sorted(second))
        for name in first:
            self.assertTrue(first[name] == second[name], f"{name} differs between two runs")

    def test_the_build_zip_holds_files_with_unusual_names(self):
        names = ("two words.txt", "two\nlines.txt", "-dash.txt", "star*[1].txt")
        for name in names:
            (self.game_folder / "page" / name).write_text(name, encoding="utf-8")
        self.commit("Add files with unusual names")
        result = self.package()
        self.assertEqual(result.returncode, 0, result.stderr)
        build = read_zip(self.submission_folder / f"{PACKAGE_NAME}-build.zip")
        self.assertEqual({name: build[name].decode() for name in names}, {name: name for name in names})

    def test_the_files_of_the_build_zip_carry_the_time_of_the_commit(self):
        # zip 的时间精度是 2 秒，所以这里用偶数秒
        (self.game_folder / "page" / "index.html").write_text("<!doctype html><title>Second</title>\n", encoding="utf-8")
        self.commit("Change the page", committer_date="2026-12-20T09:00:02+00:00")
        result = self.package()
        self.assertEqual(result.returncode, 0, result.stderr)
        with zipfile.ZipFile(self.submission_folder / f"{PACKAGE_NAME}-build.zip") as archive:
            self.assertEqual({entry.date_time for entry in archive.infolist()}, {(2026, 12, 20, 9, 0, 2)})

    def test_the_source_leaves_out_the_records_of_the_team(self):
        records = (
            "DESIGN.md", "WAVES.md", "FINDINGS.md", "RESTART.md", "CHECKPOINT.md", "SUBMISSION.md", "AI-STATEMENT.md",
            "check.log", "evidence/quick.log", "evidence/session-2027-01-02T17-10-00-000Z.json",
        )
        kept = {"README.md": "How to run the game.\n", "page/design.md": "A file of the game.\n"}
        for name, text in {**dict.fromkeys(records, "Working record.\n"), **kept}.items():
            path = self.game_folder / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text, encoding="utf-8")
        self.commit("Add the records of the team")
        result = self.package()
        self.assertEqual(result.returncode, 0, result.stderr)
        source = read_zip(self.submission_folder / f"{PACKAGE_NAME}-source.zip")
        self.assertEqual(
            sorted(source), sorted(f"{PACKAGE_NAME}-source/{name}" for name in SOURCE_FILES | kept)
        )

    def test_the_checksums_match_the_files(self):
        self.assertEqual(self.package().returncode, 0)
        lines = (self.submission_folder / "SHA256SUMS").read_text(encoding="utf-8").splitlines()
        recorded = {name: digest for digest, name in (line.split() for line in lines)}
        actual = {
            path.name: hashlib.sha256(path.read_bytes()).hexdigest()
            for path in self.submission_folder.iterdir()
            if path.name != "SHA256SUMS"
        }
        self.assertEqual(len(actual), 3)
        self.assertEqual(recorded, actual)

    def test_uncommitted_changes_stop_the_packaging(self):
        (self.game_folder / "page" / "index.html").write_text("changed\n", encoding="utf-8")
        result = self.package()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("uncommitted changes", result.stderr)
        self.assertFalse(self.submission_folder.exists())

    def test_a_failed_check_leaves_no_package(self):
        failing = PACKAGE_JSON | {"scripts": {"check": "exit 3"}}
        (self.game_folder / "package.json").write_text(json.dumps(failing), encoding="utf-8")
        self.commit("Break the check")
        self.assertNotEqual(self.package().returncode, 0)
        self.assertFalse(self.submission_folder.exists())

    def assert_the_licence_stops_the_packaging(self):
        result = self.package()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("no LICENSE", result.stderr)
        self.assertFalse((self.output_root / "submission").exists())
        self.assertFalse((self.output_root / "development").exists())

    def test_a_game_without_a_licence_stops_before_the_export(self):
        (self.game_folder / "LICENSE").unlink()
        self.commit("Remove the licence")
        self.assert_the_licence_stops_the_packaging()
        # 写好而没有 commit 的 LICENSE 不会进入 source archive
        (self.game_folder / "LICENSE").write_text(SOURCE_FILES["LICENSE"], encoding="utf-8")
        self.assert_the_licence_stops_the_packaging()

    def test_an_empty_licence_stops_before_the_export(self):
        (self.game_folder / "LICENSE").write_text("", encoding="utf-8")
        self.commit("Empty the licence")
        self.assert_the_licence_stops_the_packaging()

    def test_an_export_without_third_party_notices_leaves_no_package(self):
        (self.game_folder / "page" / "third-party-notices.txt").unlink()
        self.commit("Remove the third-party notices")
        result = self.package()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("the export has no third-party-notices.txt", result.stderr)
        self.assertFalse((self.output_root / "submission").exists())

    def test_a_failure_after_the_export_leaves_no_package(self):
        # 每个文件都小于 file size limit，两个文件合成的 build zip 超过它：export 成功，zip 失败
        for name in ("first.bin", "second.bin"):
            (self.game_folder / "page" / name).write_bytes(os.urandom(RANDOM_FILE_BYTES))
        self.commit("Add two files that do not compress")
        result = self.package(
            preexec_fn=lambda: resource.setrlimit(resource.RLIMIT_FSIZE, (FILE_LIMIT_BYTES, FILE_LIMIT_BYTES))
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertTrue((self.output_root / "development" / GAME_ID / VERSION / "index.html").exists(), result.stderr)
        self.assertEqual(list((self.output_root / "submission").iterdir()), [])

    def test_an_existing_package_stays_as_it_is(self):
        self.assertEqual(self.package().returncode, 0)
        before = {path.name: path.read_bytes() for path in self.submission_folder.iterdir()}
        result = self.package()
        self.assertNotEqual(result.returncode, 0)
        self.assertIn("exists", result.stderr)
        self.assertEqual({path.name: path.read_bytes() for path in self.submission_folder.iterdir()}, before)


if __name__ == "__main__":
    unittest.main()
