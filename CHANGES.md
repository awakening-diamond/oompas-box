## OOMPAS Box 1.4.12

- New channel **49: Rainbow Hits 1**, with **The Double Rainbow House**: all eight episodes in order, around the clock,
  with bumpers in the breaks and between episodes. The guide shows each episode's description.
- During bumpers on the series channels (49, 57 and 62), a timer at the top right shows how long until the show is back.

## OOMPAS Box 1.4.11

- New channel **57: BEARtv**, with Bear's own home-and-land shows. First up: **The Farmhand**, all three episodes in
  order, around the clock, with a bumper between episodes. The guide shows each episode's description.

## OOMPAS Box 1.4.10

- Love Canyon (channel 62) has a new animated corner logo.

## OOMPAS Box 1.4.9

- Love Canyon: a **bumper block** from 1:40 pm MST leads into the Season 3 premiere at 2:00 pm (December 6).

## OOMPAS Box 1.4.8

- Fix: when Love Canyon's schedule starts over, the guide no longer hides the first episode behind the last few minutes
  of the one before it.

## OOMPAS Box 1.4.7

- Love Canyon (channel 62) has **two new seasons**: Season 3 (Brandy, 3 episodes) and Season 4 (Melissa, 2 episodes),
  with subtitles and bumpers in their breaks. Season 3 premieres **Sunday December 6 at 2:00 pm MST**, and the whole
  series then carries on in order.
- Love Canyon has **16 bumpers** now, and each one gets 60 seconds, so they play in full.
- The part breaks in the first two seasons are a little more precise.

## OOMPAS Box 1.4.6

- Channel 62 (Love Canyon) now starts over from **Season 2, Episode 1 at 5:00 pm MST on December 3** (moved from 4:00 pm).
- Love Canyon has a new animated logo in the corner.
- Windows: updates install **without the setup window**. When an update is ready, click Restart now and OOMPAS Box
  updates itself and opens again. (This one update still shows the setup window, one last time.)

## OOMPAS Box 1.4.5

- Channel 62 (Love Canyon) starts over from **Season 2, Episode 1 ("Soulmate") at 4:00 pm MST on December 3**, then
  carries on in order from there.
- Love Canyon's bumpers each take **50 seconds**: a shorter one plays again until the time is up, a longer one is cut.
- New bumpers added to the Love Canyon bumper playlist on YouTube show up on the channel by the next day.

## OOMPAS Box 1.4.4

- The guide shows **what each show is about**. On channel 62 (Love Canyon) the top of the guide shows the episode
  number, title and a short description, and the grid shows the series name. On channels 69 and 420 the top of the
  guide shows the video's title with a one-line summary of it.

## OOMPAS Box 1.4.3

- New channel **62: Love Canyon**. All seven episodes play in order, around the clock, with a bumper in each
  break and between episodes. Press **T** (or CC) for subtitles. The channel has its own logo in the corner.
- The guide shows **4 channels** at a time instead of 6, so there's room for longer show titles (up to two lines).
  The panel at the top is taller, with more room for the show's description.
- The guide **fills a widescreen window** (16:9) instead of leaving black bars at the sides. In a 4:3 window it
  looks as before.
- Fix: **Hide YouTube's on-screen extras** works again. YouTube changed its player, so the title, YouTube button,
  share button and "More videos" were showing again.

## OOMPAS Box 1.4.2

- Channels keep playing (and keep drawing, for OOMPAS Cast) when the OOMPAS Box window is covered by other windows,
  minimized or not focused. YouTube's player no longer pauses itself, and if anything pauses a channel it carries on
  where the schedule is.
- YouTube channels are **levelled** to match the other channels: they play a little lower, and quiet videos are
  turned up (from YouTube's own loudness measurement of each video), so you're not riding the volume.

## OOMPAS Box 1.4.1

- Fix: "Hide YouTube's on-screen extras" didn't work: YouTube's page refuses styles it didn't add itself. The app now uses
  methods that page allows.

## OOMPAS Box 1.4.0

- New setting: Settings → YouTube → **Hide YouTube's on-screen extras**: hides the title bar, YouTube logo, end-screen
  cards, pause and ad pop-ups inside YouTube's player, for a cleaner TV picture. Off unless you turn it on. (YouTube's rules
  for apps don't allow changing its player, so this is meant for personal use.)

## OOMPAS Box 1.3.6 (engine update)

- Channels 69 and 420 show the **Double Rainbow TV** logo in the bottom-right corner, see-through like a TV station's.
  (Any built-in channel can have one: a `"bug"` image name in `lineups/youtube.json`, the image in `tv/bugs/`.)

## OOMPAS Box 1.3.5 (engine update)

- Channels 69 and 420 can now follow one **shared video list** published in the repo, so everyone with OOMPAS Box gets the
  same videos at the same times. A daily GitHub Action makes the list with the YouTube Data API (all uploads, not just the
  200 the player hands over). Until its API key is set up, each app reads the list itself as before.

## OOMPAS Box 1.3.4 (engine update)

- Safety net for 1.3.3's list reading in case YouTube's player doesn't say which video it's on.

## OOMPAS Box 1.3.3 (engine update)

- Fix: YouTube channels could play a different video than the guide said, and loop it. Reading a playlist sometimes took a
  video's length and title from the one before it; it now waits until the player is really on each video. Lists read by
  older versions are read again automatically.
- If a video turns out shorter or longer than listed, the schedule corrects itself, and a video that ends early is never
  replayed; the channel waits for the next one.
- The shuffle keeps its order when a video is added or dropped.
- Captions (CC) now come on by themselves on every video and channel when the setting is on.

## OOMPAS Box 1.3.2

- Safer engine updates: a new engine is downloaded in the background and starts the next time OOMPAS Box opens, instead of
  switching while you watch. Help → Check for Updates offers to restart right away.
- The log is now kept on disk (`oompas.log` in the data folder; the run before is `oompas-previous.log`), with a memory line
  every 5 minutes and a note if the window stops responding. Help → Show Log File.

## OOMPAS Box 1.3.1 (engine update)

- New: **captions (CC).** Press **T**, click the **CC** button (move the mouse to show it), or Settings → Picture → Captions.
  Works on YouTube channels (English captions when the video has them) and IPTV channels whose streams carry subtitles or TV
  closed captions. The old-tape channels don't have captions to show.

## OOMPAS Box 1.3.0

- **Updates without reinstalling.** The engine (channels, guide, YouTube, IPTV, the TV screens) now updates itself from GitHub
  in the background and switches over in a couple of seconds, no installer and no restart. The installer is only needed when the
  app around it changes. Help → About shows both versions.

## OOMPAS Box 1.2.3

- Fix: YouTube channels made from a channel (`youtube.com/@name`) couldn't find their videos. The channel lookup is more careful
  (the page also names other channels), the video list gets a second way to load, and if YouTube still won't list them, the
  channel starts with its newest 15 videos.

## OOMPAS Box 1.2.2

- The built-in channel lists (channels 69 and 420, the 2000s Cable lineup) now update themselves from GitHub every few hours,
  so fixes to them no longer need a new version.
- Releases are now built and published automatically.

## OOMPAS Box 1.2.1

- New: **channels 69 and 420**, built in: Hungrybear9562's videos, shuffled, each channel on its own schedule.

## OOMPAS Box 1.2.0

- New: **YouTube channels.** Make a channel from any YouTube playlist or YouTube channel; it plays on a schedule like TV, with
  real titles and times in the guide. Settings → YouTube → Add a YouTube channel.

## OOMPAS Box 1.1.1

- New: **TV guides for IPTV.** Real show listings from the free Pluto TV, Samsung TV Plus, Plex and Roku guides, matched to your
  channels automatically (94 of the 100 2000s Cable channels). Settings → IPTV → Free TV guides.

## OOMPAS Box 1.1.0

- New: **2000s Cable**, 100 hand-picked national channels (official free sources only) on 100–199. Settings → IPTV → Free channel lists.
- OOMPAS Box's own channels are off by default (Settings → Channels: Off / Guide & Weather / All); Spelunkr's stay.
- English filter also drops networks iptv-org mislabels as English (Telemundo, Univision, Vevo Latino, …).
- A PC/Mac app now: everything for running the MiSTer directly (scripts, Groovy sender, MPEG-2 streams) is gone. To watch on a CRT, cast the window with OOMPAS Cast.
- The engine only listens on this computer, so there's no firewall prompt.
- Updates itself: checks GitHub for new versions (Windows installs on restart; Mac shows a download link). Help → Check for Updates.
- IPTV: Languages filter (from iptv-org's language data), combines with Countries and Categories.
- IPTV: "Check which channels play" tests every channel from your PC; "Hide channels that don't play".
- IPTV: cleaner channel names ("(720p)", "[Geo-blocked]" shown as tags).
- Picture shapes (Z): Fit, Trim bars, Fill window, Stretch. View → Window Size; the window keeps its size.
- File → Edit Channel Lineup: your own copy of the channel list.
