import { Config } from '@remotion/cli/config';

// Remotion normally downloads its own headless Chrome; this machine's network blocks that
// host, so use the headless shell that Playwright already installed. On your own computer,
// delete this line and Remotion will download its browser by itself.
Config.setBrowserExecutable('/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setCodec('h264');
Config.setCrf(18);
