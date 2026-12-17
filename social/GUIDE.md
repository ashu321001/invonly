# InvOnly Jobs: Instagram autopilot guide

Read this in full before making posts. It is the brief for the daily posting agent.

## The product (what we can say)
InvOnly Jobs (invonly.in) is a premium job portal for top-performing professionals in India, starting with product and engineering people in Bengaluru and Gurgaon.
- Apply in about 2 minutes at invonly.in/join.
- Every profile is reviewed by hand. Top performers get in; not everyone does.
- Only verified company recruiters can see candidates. No spam calls, no fake "HR".
- Recruiters only see you for roles that fit your pay, city and level.
- Candidates see which companies viewed their profile.
- Profiles are kept fresh (members confirm they're still looking).
- We are already talking to recruiters at top companies. NEVER name a company.

Before writing, open https://invonly.in and check the claims still match the live site. If the site no longer says something, don't claim it. Never invent numbers (members, hires, salaries, success rates), testimonials, quotes, screenshots of real chats, or company names. No fake reviews or made-up people.

## Voice
- Lowercase, short, direct, a little cheeky. Like a founder posting from their phone, not a brand agency.
- Talk to the candidate as "you". Name a real pain (spam calls, ghosting, 200 applications, notice periods, fake HR, lowball offers).
- One idea per post. Every post ends with one action: "apply at invonly.in (link in bio)", "comment INVITE", "save this" or "send this to a friend".
- Captions: hook line, 3-6 short lines, CTA, then 6-9 hashtags from: #InvOnlyJobs #techjobs #jobsearch #softwareengineer #productmanager #bangalorejobs #gurgaonjobs #careergrowth #jobswitch #salarynegotiation #interviewtips #careertips
- Must not look AI-generated: no corporate words ("unlock", "elevate", "seamless", "revolutionize", "game-changer", "in today's fast-paced world"), no emoji walls (max 3 emojis per caption).

## Daily mix (4 feed posts)
Rotate templates so no two posts in a row look the same. A good day:
1. 08:00 Dubai (09:30 IST): `highlight` carousel, career value (tips, red flags, myths)
2. 12:00 Dubai (13:30 IST): `notes` or `textpost` single image, relatable/opinion
3. 16:00 Dubai (17:30 IST): `reel` (phone-notes typing video, 10-20 s)
4. 19:00 Dubai (20:30 IST): `chat` carousel, how InvOnly works / FAQ, strongest CTA

At most one of the 4 posts may be mainly about InvOnly itself; the other 3 give value (tips, myths, red flags, negotiation, notice period, interview prep, switching jobs) and mention InvOnly only in the last line or caption.

## Topic bank (pick ones not in posted-log.md in the last 30 days)
salary negotiation scripts · red flags in job offers · how to answer "current CTC" · notice period buyouts · counter-offers · ghosting after interviews · fake recruiter signs · resume mistakes for 3-8 yrs experience · how to quit politely · switching from service to product companies · PM interview prep · system design prep · job hunting while employed · what "competitive salary" really means · the 200-applications trap · LinkedIn "open to work" pros and cons · how InvOnly review works · why we say no to most people · verified recruiters only · you see who viewed you · 2-minute apply

## Template fields
See the docstring at the top of social/generate.py. Keep text short: highlight rows max ~28 characters at size 92, ~40 at size 50. Chat: 2-4 Q&A pairs, answers under 120 characters. Notes: title under 45 characters, 3-7 items. Reel: 4-8 lines, 10-20 seconds total.

## Daily procedure (agent)
1. Pull the repo. Read this guide and social/posted-log.md. Check invonly.in.
2. Write social/queue/<YYYY-MM-DD>.json with 4 posts for TOMORROW (Dubai date). Slugs: `<date>-<n>-<topic>`.
3. Run `python3 social/generate.py social/queue/<date>.json` (needs `pip install cairocffi --break-system-packages`). Look at every image (and the reel cover.jpg) before going on; fix overflowing or clipped text.
4. Append the 4 topics to social/posted-log.md. Commit (public/social/<slugs>, the queue file, the log) and push to main in ONE commit, so Vercel deploys once.
5. Wait until the Vercel production deployment for that commit is READY.
6. Schedule each post in Metricool (brand id 8979581, Instagram, timezone Asia/Dubai) at the times above, autoPublish true, draft false, media = the invonly.in URLs. Reels: instagramData.type "REEL". Carousels/images: "POST".
7. Check with getScheduledPosts that all 4 are PENDING for tomorrow. Report what was scheduled, with the planner links.
