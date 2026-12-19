**Install:** download the zip below, unzip it, and drag Repobox into Applications. It needs a Mac with Apple silicon and macOS 13 or later.

**Opening it the first time.** Repobox isn't signed with an Apple Developer ID yet, so macOS stops it once:
- **macOS 15 or later:** open Repobox and click **Done**. Then go to **System Settings → Privacy & Security** and click **Open Anyway** next to "Repobox was blocked".
- **macOS 13 or 14:** Control-click Repobox in Applications, choose **Open**, then **Open** again.

Or run `xattr -dr com.apple.quarantine /Applications/Repobox.app` in Terminal. The source is all here if you'd rather [build it yourself](https://github.com/codebyNJ/repobox#run-it).
