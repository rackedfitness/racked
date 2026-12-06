# Racked — App Store listing (first submission)

Drafted against Apple's App Store limits and App Review metadata rules
(`.claude/skills/aso`). Counts are checked. Paste each field into App Store
Connect → your app → the version page / App Information.

Words are never repeated across title, subtitle and keywords — Apple indexes
each word once, so a repeat wastes space.

---

## Name (27 / 30)

```
Racked: Gym Workout Tracker
```

## Subtitle (28 / 30)

```
Log Lifts, Hit PRs & Rank Up
```

## Keywords (99 / 100 bytes — commas, no spaces)

```
weightlifting,strength,bodybuilding,powerlifting,training,fitness,progress,leaderboard,streak,gains
```

Not included on purpose: competitor app names and prices (2.3.7 rejection
trigger), and words already in the name/subtitle (gym, workout, tracker, log,
lifts, hit, prs, rank, up).

## Promotional text (144 / 170 — not indexed; editable any time without a new build)

```
Every rep logged, every PR celebrated. Rank up each lift from Bronze to Champion, keep your streak alive and see who runs your gym. Free to use.
```

## Categories

- Primary: **Health & Fitness**
- Secondary: **Sports** (optional)

## Description (not indexed by Apple — written to convert)

```
Racked is the workout tracker that makes every rep count. Log your sets in seconds, watch new PRs light up the screen, and rank every lift from Bronze to Champion.

LOG FAST
• Build a workout in a few taps: weight, reps, warm-ups, supersets and notes
• Built-in rest timer that counts down while you lift
• Suggested next weights from your last session, so you keep progressing
• Save routines as plans and reuse them
• Import your history from a CSV export
• Plate calculator for loading the bar

HIT PRS
• Racked spots a new personal record the moment you finish the set — and celebrates it
• Every PR is saved, so you can see exactly when you got stronger

RANK UP
• Strength ranks for each lift, from Bronze to Champion, based on your bodyweight
• Keep your training streak alive with streak tracking and reminders
• Progress charts for every exercise, plus bodyweight trends, a training calendar and a muscle map of what you've hit this week

TRAIN WITH FRIENDS
• Follow friends, like and comment on workouts
• Weekly leaderboards for your friends — and for everyone who trains at your gym
• Tag the gym you trained at and find and rate gyms near you, including hotel gyms when you travel
• Private by default: new accounts are private, and you approve who follows you
• Block and report anyone, any time

APPLE HEALTH
• Save finished workouts and active calories to Apple Health (optional)

RACKED PREMIUM (optional subscription)
• AI workout generator: snap a photo of the equipment around you, or list it, and get a workout built from it
• Full strength rankings on every lift
• Monthly and all-time leaderboards
• Share recap cards without the Racked wordmark

Racked Premium is an auto-renewing monthly subscription, with a free trial for eligible new subscribers. Payment is charged to your Apple Account when you confirm the purchase (after the trial ends, if you start one). It renews automatically unless canceled at least 24 hours before the end of the current period. Manage or cancel any time in your Apple Account subscription settings. Prices may vary by location.

Terms of Use: https://racked-xyao.vercel.app/terms
Privacy Policy: https://racked-xyao.vercel.app/privacy
```

Also fill in App Store Connect → App Information:
- **Privacy Policy URL:** `https://racked-xyao.vercel.app/privacy`
- **Terms of Use (EULA):** use Apple's standard EULA, or set a custom EULA linking to `/terms`
- **Support URL:** needs a page with your support email — I'll add one once the support address exists.

## Screenshot captions (first 3 matter most — 90% of shoppers never scroll past them; captions are indexed)

Use iPhone 6.9" screenshots (1320 × 2868). Never shoot with `?demo=streak` —
screenshots must show the real app (2.3.3).

1. **Log every set in seconds** — workout screen with a few sets ticked
2. **Every PR, celebrated** — the NEW PR moment on a set row
3. **Rank up every lift** — rank-up overlay / rank badges
4. **See who runs your gym** — leaderboard on the My Gym tab
5. **Track your progress** — progress chart + bodyweight trend
6. **Keep the streak alive** — streak card / training calendar
7. **AI workouts from your gym** (Premium) — generator screen with an equipment photo

The promo reels in `C:\Users\Ethan\Racked-Promo` can be cut to 15–30s for an
app preview video (autoplays muted in the store).

## Age rating questionnaire

Answer honestly: **user-generated content** (comments, photos, gym reviews) —
yes, with filtering, reporting and blocking. No gambling, mature or
medical content. Expect **13+**, which matches the in-app 13+ sign-up check.

## App Privacy ("nutrition label")

Matches `native/ios/PrivacyInfo.xcprivacy`. Data linked to the user, used for
app functionality only, **no tracking**: email, name, user ID, photos,
fitness (workouts, bodyweight), other user content (comments, reviews),
coarse location (gym search), purchase history.

## App Review notes (App Store Connect → App Review Information → Notes)

Fill the bracketed parts before submitting.

```
Thanks for reviewing Racked, a workout tracker with optional social features.

DEMO ACCOUNT
Email: [demo email]   Password: [demo password]
This account has Premium active and existing workouts, follows and comments so every feature is reachable.

KEY FEATURES AND WHERE TO FIND THEM
• Log a workout: start one from the Home or Workouts tab. Tick a set heavier than before to see the PR celebration.
• Apple Health: after finishing a workout the app asks to save it to Apple Health (write only; Racked does not read Health data).
• Rest timer notifications: tick a set during a workout; a local notification fires when rest ends if the app is in the background.
• Gym search: Gyms tab. "Use my location" is optional; you can type an area instead.

PREMIUM / IN-APP PURCHASE
Premium is sold in the app as an auto-renewing subscription via In-App Purchase (Premium screen: Settings → Racked Premium), with Restore Purchases on the same screen. Users who already subscribed on our website can use Premium in the app (3.1.3(b)); the app never links to or mentions external purchasing.

AI WORKOUT GENERATOR (Premium)
Premium → generate a workout from a photo or typed list of gym equipment. Before anything is sent, the app asks for permission to share the photo/list with our AI provider, Anthropic. Output is limited to exercises from our built-in library.

USER-GENERATED CONTENT SAFEGUARDS (1.2)
• Objectionable words are filtered automatically from comments, workout titles/notes, plan names and gym reviews; offensive display names are rejected.
• Every comment, workout, gym review and profile can be reported; users can be blocked from their profile, which hides their content.
• Reports are reviewed by us within 24 hours; content can be removed and users actioned.
• Users agree to the Terms (zero tolerance for abusive content) at sign-up.

ACCOUNT DELETION
Settings → Delete my account permanently deletes the account and all associated data.
```

> Before submitting: make sure someone actually checks /admin reports every day —
> the Terms and these notes promise a 24-hour response.
