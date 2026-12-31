# Test-Pattern-Generator
Creates Test Patterns for Projector/Monitor Arrays.

Open the tool: https://source4man.github.io/Test-Pattern-Generator/test-pattern-generator/

It runs in any current browser with nothing to install. The full guide is under **Help** in the tool, and in [README.txt](test-pattern-generator/README.txt).

## Install it as an app

It gets its own icon and window. After it has loaded once, it also opens without internet. Try that with Wi-Fi off before you rely on it at a job.

**Mac**
1. Open [the tool](https://source4man.github.io/Test-Pattern-Generator/test-pattern-generator/) in Safari. This needs macOS Sonoma or newer.
2. Choose **File > Add to Dock**, then **Add**.

Chrome and Edge on a Mac work too: press **Install app** on the page. Firefox on a Mac can use the page but can't install it.

**Windows**
1. Open [the tool](https://source4man.github.io/Test-Pattern-Generator/test-pattern-generator/) in Edge or Chrome.
2. Press **Install app** on the page. You can then pin it to the taskbar.

Firefox 143 or newer can also add it to the taskbar, with the web apps button in its address bar.

**Saves** stay on your computer, and each browser or installed app keeps its own. To move them, press **Back up all** in one copy and **Upload config** in the other.

**Updates:** quit the app fully and open it again. Press **Update and reload** when it appears.

## Put your own copy on GitHub

You only need this to run a separate copy at your own web address. GitHub Pages is free for public repositories. Anyone can see the program's files there, but your saves stay on your computer.

1. Sign in to GitHub, or make a free account and [verify your email address](https://github.com/settings/emails).
2. On this page, choose **Code > Download ZIP** and unzip it. You need the `test-pattern-generator` folder inside.
3. Press **+** at the top right, then **New repository**. Give it a name, choose **Public**, turn on **Add README**, and press **Create repository**.
4. Choose **Add file > Upload files**. Drag the whole `test-pattern-generator` folder onto the page, wait for the files to finish, and press **Commit changes**.
5. Open **Settings**, then **Pages**. Under **Build and deployment**, set Source to **Deploy from a branch**, the branch to **main** and the folder to **/ (root)**, then press **Save**.
6. Open the **Actions** tab and wait for a green check. It usually takes a minute or two, but can take 10.
7. Open `https://USERNAME.github.io/REPOSITORY/test-pattern-generator/` with your own names in it. Without the last part, you only see the README.

**To put up a new version,** upload the new `test-pattern-generator` folder the same way. Files with the same names are replaced, and installed copies then offer **Update and reload**.

**If the build stays on Queued,** look at [GitHub's status page](https://www.githubstatus.com/) for a problem with Actions, and wait for it to clear. If it is still stuck after that, make any small edit to the README and commit it. That starts a new build, and you can ignore the old one.

**If the page isn't found,** check the address, including capital letters and the last part, and check that the repository is public.
