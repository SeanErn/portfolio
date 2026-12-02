Rewrite any item in your own voice on the blank line under its "Yours:".
Leave a "Yours:" blank to keep the current text as it is.
Don't change the IDs (H1, SP2, …); they're how your versions get matched back to the code.

Items marked "(also shown on /simple)" appear in more than one place; one rewrite updates them all. Short labels are grouped under "Labels" in each section, one line each.

---

## 1. Page meta

### M1 · Meta description (search results, link previews)
`src/routes/+page.svelte:43`
> Sean Ernstes: computer engineering at Georgia Tech, software engineer at Speechify, lead maintainer of QuestNav.

Yours:


#### Labels (top header bar)
- **M2** · `src/routes/+page.svelte:50` · "S.Ernstes" → Yours: 
- **M3** · `src/routes/+page.svelte:55` · "Simple view" → Yours: 

---

## 2. Hero

### H1 · Lede
`src/lib/kit/Hero.svelte:90–91`
> I'm a with a passion for developing robotics software and hardware systems. Currently a software engineer at Speechify and a computer engineering student at Georgia Tech

Yours:


### H2 · Headline (small line above your name)
`src/lib/content.ts:8 → person.headline` (also shown on /simple)
> Computer Engineering student & open-source maintainer

Yours:


#### Labels
- **H3** · `src/lib/kit/Hero.svelte:95` · "Board map" → Yours: 

---

## 3. Speechify

### SP1 · Role line
`src/lib/content.ts:33 → speechify.role` (also shown on /simple)
> Software Engineer

Yours:


### SP2 · Read-aloud sentence (highlighted word by word)
`src/lib/chapters/Speechify.svelte:18`
> I just joined Speechify as a software engineer, and I lead the Firefox extension.

Yours:


### SP3 · Project caption, headline
`src/lib/chapters/Speechify.svelte:248`
> Firefox extension.

Yours:


### SP4 · Project caption, body
`src/lib/chapters/Speechify.svelte:250–251`
> Speechify in Firefox: the add-on that reads any web page aloud. I'm the engineer leading it.

Yours:


### SP5 · Figure caption
`src/lib/chapters/Speechify.svelte:326`
> Fig. 1 — Read aloud

Yours:


### SP6 · Note 1
`src/lib/content.ts:36 → speechify.notes[0]` (shown on /simple only)
> Software engineer on the team behind the text-to-speech app.

Yours:


### SP7 · Note 2
`src/lib/content.ts:36 → speechify.notes[1]` (shown on /simple only)
> Leads the Firefox extension.

Yours:


#### Labels
- **SP8** · `src/lib/chapters/Speechify.svelte:237` · "Read aloud" → Yours: 
- **SP9** · `src/lib/chapters/Speechify.svelte:247` · "Project" / "Lead" → Yours: 
- **SP10** · `src/lib/chapters/Speechify.svelte:258` · "A0 · Voice · 1 ch analog" → Yours: 

---

## 4. QuestNav

### Q1 · Role line
`src/lib/content.ts:41 → questnav.role` (also shown on /simple)
> Lead Maintainer

Yours:


### Q2 · Note 1
`src/lib/content.ts:45 → questnav.notes[0]` (shown on /simple)
> Architected the cross-platform VSLAM pipeline (Unity/C#, Java, Vue) for robot localization on Meta Quest 3.

Yours:


### Q3 · Note 2
`src/lib/content.ts:46 → questnav.notes[1]` (shown on /simple)
> Grew it to 140+ stars, 80+ forks and 400+ commits across 20+ releases; adopted as a vendor dependency by FRC teams worldwide.

Yours:


### Q4 · Note 3
`src/lib/content.ts:47 → questnav.notes[2]` (shown on /simple)
> Built for FIRST Robotics teams, it has expanded to other robots as low-cost localization: less money, off-the-shelf parts, little expertise needed.

Yours:


### Q5 · Note 4
`src/lib/content.ts:48 → questnav.notes[3]` (shown on /simple)
> Built the multi-language CI/CD pipeline on GitHub Actions: automated builds, doc generation and multi-target releases.

Yours:


### Q6 · Lede
`src/lib/chapters/QuestNav.svelte:168–169`
> Good robot localization used to take expensive sensors, hard-to-find parts and an expert to tune them. QuestNav swaps all three for a headset you can buy off the shelf.

Yours:


### Q8 · Lede, second paragraph
`src/lib/chapters/QuestNav.svelte:172–173`
> I lead the open-source project. It was built for FIRST Robotics teams, students on tight budgets, and has since spread to other robots that need localization without the price tag.

Yours:


### Q30 · Fig. 1 heading
`src/lib/chapters/QuestNav.svelte:181`
> Good localization, off the shelf.

Yours:


### Q31 · Fig. 1 paragraph
`src/lib/chapters/QuestNav.svelte:183–185`
> A VR headset already knows exactly where it is: inside-out tracking fuses camera frames and IMU data into a full 6-DoF pose, with no markers on the walls. It's mass-produced, in stock and calibrated at the factory.

Yours:


### Q9 · Fig. 2 heading
`src/lib/chapters/QuestNav.svelte:199`
> Wheels slip. Cameras don't.

Yours:


### Q10 · Fig. 2 paragraph
`src/lib/chapters/QuestNav.svelte:201–203`
> Wheel odometry drifts with every bump and skid. The headset keeps locking onto features it has already seen, so the error stays near zero, with no lidar, no motion-capture room and no SLAM expert on the team.

Yours:


### Q11 · Fig. 2 closing note
`src/lib/chapters/QuestNav.svelte:217`
> A vendor dependency for FRC teams worldwide, and now low-cost localization for robots beyond FIRST.

Yours:


### Q12 · No-3D fallback message (shown only if WebGL fails)
`src/lib/chapters/QuestNav.svelte:105`
> WebGL is unavailable here, so the headset stays in the drawer.

Yours:


#### Labels
- **Q32** · `src/lib/chapters/QuestNav.svelte:180` · "Fig. 1 — The sensor" → Yours: 
- **Q13** · `src/lib/chapters/QuestNav.svelte:188` · cost-table column heads "The usual way" / "QuestNav" → Yours: 
- **Q14** · `src/lib/chapters/QuestNav.svelte:189` · Money row "specialist sensors" / "one consumer headset" → Yours: 
- **Q15** · `src/lib/chapters/QuestNav.svelte:190` · Parts row "niche vendors, lead times" / "any electronics store" → Yours: 
- **Q16** · `src/lib/chapters/QuestNav.svelte:191` · Skill row "calibration and SLAM tuning" / "mount it, add a library" → Yours: 
- **Q17** · `src/lib/chapters/QuestNav.svelte:189–191` · cost-table row names "Money" / "Parts" / "Skill" → Yours: 
- **Q20** · `src/lib/chapters/QuestNav.svelte:198` · "Fig. 2 — On the field" → Yours: 
- **Q21** · `src/lib/chapters/QuestNav.svelte:206–208` · legend "QuestNav (VSLAM)" / "Wheel odometry" / "Mapped features" → Yours: 
- **Q22** · `src/lib/chapters/QuestNav.svelte:145–155` · pose readout "pose" / "QuestNav" / "Odometry" / "drift" → Yours: 
- **Q25** · `src/lib/scene/stage.ts:129` · 3D callout "IR tracking cameras" / "inside-out 6DoF" → Yours: 

---

## 5. FRC 5152

### F1 · Role line
`src/lib/content.ts:55 → frc.role` (also shown at the end of the season ledger, `Frc.svelte:91`, and on /simple)
> Software Team Lead

Yours:


### F2 · Chapter note 1
`src/lib/chapters/Frc.svelte:14`
> Taught myself Java and WPILib, then led software for four seasons, moving up to Software Lead.

Yours:


### F3 · Chapter note 2
`src/lib/chapters/Frc.svelte:15`
> Managed and trained a team of seven, so the work keeps going after I leave.

Yours:


### F4 · Chapter note 3
`src/lib/chapters/Frc.svelte:16`
> Programmed the autonomous and vision systems behind 12+ awards; helped the team qualify for the FIRST World Championship twice.

Yours:


### F5 · Résumé note 1 (an older wording of F2)
`src/lib/content.ts:59 → frc.notes[0]` (shown on /simple only)
> Taught myself Java and WPILib, then led software across four seasons, advancing to Software Lead.

Yours:


### F6 · Résumé note 2 (an older wording of F3)
`src/lib/content.ts:60 → frc.notes[1]` (shown on /simple only)
> Managed and trained a team of seven, building a talent pipeline that outlasts me.

Yours:


### F7 · Résumé note 3 (an older wording of F4)
`src/lib/content.ts:61 → frc.notes[2]` (shown on /simple only)
> Programmed autonomous and vision systems that earned 12+ awards; helped the team qualify for the FIRST World Championship twice.

Yours:


#### Labels
- **F8** · `src/lib/chapters/Frc.svelte:90` · "Oct 2022 · taught myself Java + WPILib" (the date is filled in automatically) → Yours: 
- **F9** · `src/lib/chapters/Frc.svelte:61` · drawing title "Season ledger" → Yours: 
- **F12** · `src/lib/chapters/Frc.svelte:97` · "Seasons led" → Yours: 
- **F13** · `src/lib/chapters/Frc.svelte:99` · "2023 – 2026 game years" → Yours: 
- **F14** · `src/lib/chapters/Frc.svelte:102` · "Team trained" → Yours: 
- **F15** · `src/lib/chapters/Frc.svelte:116` · "Worlds qualifications" → Yours: 
- **F16** · `src/lib/chapters/Frc.svelte:120` · "FIRST Championship" → Yours: 
- **F17** · `src/lib/chapters/Frc.svelte:59` · screen-reader label "Season ledger" → Yours: 

---

## 6. Chick-fil-A

### C1 · Role line
`src/lib/content.ts:70 → cfa.role` (also shown on /simple)
> Manager in Training (Shift Leader)

Yours:


### C2 · Lede
`src/lib/chapters/Cfa.svelte:294`
> Shift lead through the lunch rush at the drive-thru: put fifteen people where the line needs them, and keep it moving.

Yours:


### C3 · Note 1
`src/lib/content.ts:74 → cfa.notes[0]` (shown on /simple only)
> Coordinate positioning and workflow for a crew of 15 during peak hours, serving 500+ guests a day with speed of service under five minutes.

Yours:


### C4 · Note 2
`src/lib/content.ts:75 → cfa.notes[1]` (shown on /simple only)
> Trained and onboarded new hires on food safety and brand standards: 100% health-inspection compliance.

Yours:


### C5 · Note 3
`src/lib/content.ts:76 → cfa.notes[2]` (shown on /simple only)
> Resolve the disruptions every shift brings (equipment, staffing, order errors) to keep guest satisfaction above 88%.

Yours:


#### Labels
- **C6** · `src/lib/chapters/Cfa.svelte:397` · end-card caption "Per shift, as shift leader" → Yours: 
- **C7** · `src/lib/chapters/Cfa.svelte:280` · end-card fact "Health-inspection compliance" → Yours: 
- **C8** · `src/lib/chapters/Cfa.svelte:280` · end-card sub-line "trained new hires on food safety" → Yours: 
- **C9** · `src/lib/chapters/Cfa.svelte:281` · end-card fact "Guest satisfaction" → Yours: 
- **C10** · `src/lib/chapters/Cfa.svelte:299–311` · readouts "Shift clock" / "Guests today" / "Crew positioned" / "Cars in line" → Yours: 
- **C11** · `src/lib/chapters/Cfa.svelte:316` · timer label "Order → window" → Yours: 
- **C12** · `src/lib/chapters/Cfa.svelte:329` · timer scale "limit 5:00" → Yours: 
- **C13** · `src/lib/chapters/Cfa.svelte:384–392` · site-plan labels "← Exit" / "Entry · 2 lanes →" / "Kitchen" / "Parking" / "Window" / "← Order point" / "Order-takers · tablets" / "Runners" / "Merge → one lane" → Yours: 
- **C15** · `src/lib/chapters/Cfa.svelte:338` · screen-reader label "Top-down drive-thru: two ordering lanes merge into one, past the window to the exit" → Yours: 

---

## 7. Otsego IT

### O1 · Role line
`src/lib/content.ts:83 → otsego.role` (also shown on /simple)
> IT Intern

Yours:


### O2 · Note 1
`src/lib/content.ts:87 → otsego.notes[0]` (shown on /simple only)
> Deployed 2,200+ Chromebooks across 5 schools in 8 weeks on a 4-person IT team.

Yours:


### O3 · Note 2
`src/lib/content.ts:88 → otsego.notes[1]` (shown on /simple only)
> Automated enterprise enrollment with an Arduino keystroke-emulation tool, speeding throughput up 12×.

Yours:


### O4 · Note 3
`src/lib/content.ts:89 → otsego.notes[2]` (shown on /simple only)
> Asset-tagged and logged every device into a central inventory database.

Yours:


### O5 · Fact line: the tool
`src/lib/chapters/Otsego.svelte:197` (shown under "12×")
> faster enrollment, Arduino keystroke tool

Yours:


### O6 · Fact line: inventory
`src/lib/chapters/Otsego.svelte:198` (shown under "All")
> asset-tagged + logged to inventory DB

Yours:


### O7 · Figure caption (charging cart)
`src/lib/chapters/Otsego.svelte:340` (the count is filled in automatically)
> Charging cart · 07/30 plugged in

Yours:


### O8 · Mock Chromebook screen, step 1
`src/lib/chapters/Otsego.svelte:94`
> Let’s get this device set up.

Yours:


### O9 · Mock Chromebook screen, step 2
`src/lib/chapters/Otsego.svelte:95`
> This device will be managed by your organization. Sign in with an enrollment account.

Yours:


### O10 · Mock Chromebook screen, step 3
`src/lib/chapters/Otsego.svelte:96` (the address is filled in from line 45)
> Signing in as enroll@otsegops.org

Yours:


### O11 · Mock Chromebook screen, step 4
`src/lib/chapters/Otsego.svelte:97`
> Applying your organization’s policies. This can take a minute.

Yours:


### O12 · Mock Chromebook screen, step 5
`src/lib/chapters/Otsego.svelte:98`
> Saved with the device record: the asset ID on its tag, and where it lives.

Yours:


### O13 · Mock Chromebook screen, step 6
`src/lib/chapters/Otsego.svelte:99`
> This device is managed by your organization.

Yours:


#### Labels
- **O14** · `src/lib/chapters/Otsego.svelte:193` · fact "Chromebooks deployed" → Yours: 
- **O15** · `src/lib/chapters/Otsego.svelte:196` · fact "person IT team" (reads "4 person IT team") → Yours: 
- **O16** · `src/lib/chapters/Otsego.svelte:353` · counter "Devices enrolled" with "×12 HID tool" → Yours: 
- **O17** · `src/lib/chapters/Otsego.svelte:358` · keystroke strip "Arduino HID tool ×12" / "Typed by hand ×1" → Yours: 
- **O18** · `src/lib/chapters/Otsego.svelte:92` · mock screen titles "Welcome" / "Enterprise enrollment" / "Enrolling device" / "Device details" / "Enrolled" → Yours: 
- **O19** · `src/lib/chapters/Otsego.svelte:250` · mock screen top bar "Device setup" / "Network · connected" → Yours: 
- **O20** · `src/lib/chapters/Otsego.svelte:289` · mock screen buttons "Back" / "Get started" / "Next" / "Done" → Yours: 
- **O21** · `src/lib/chapters/Otsego.svelte:324` · screen-reader label "Charging cart filling with Chromebooks" → Yours: 

---

## 8. Georgia Tech

#### Labels
- **G2** · `src/lib/content.ts:97 → gatech.degree` · role line "B.S. Computer Engineering" (also shown on /simple) → Yours: 
- **G3** · `src/lib/content.ts:101 → gatech.teams` · "GT Propulsive Landers (avionics)" / "Chi Phi" (also shown on /simple) → Yours: 
- **G5** · `src/lib/chapters/Gatech.svelte:16, 28, 37` · spec headings "GPA" / "Coursework" / "Teams" → Yours: 
- **G6** · `src/lib/content.ts:100 → gatech.coursework` · "Digital Systems Design" / "Object-Oriented Programming" (also shown on /simple) → Yours: 

---

## 9. Skills

### K1 · Technical skills (left side of the chip)
`src/lib/content.ts:105–120 → skills.technical` (also shown on /simple)
> Java · C# · Git · OOP · Computer vision · Visual SLAM · Sensor fusion · Kalman filtering · Robotics · Autonomous systems · Unity · Protocol Buffers · CI/CD · Database admin

Yours:


### K2 · Professional skills (right side of the chip)
`src/lib/content.ts:121–131 → skills.professional` (also shown on /simple)
> Team leadership · Software project mgmt · Problem solving · Delegation · Conflict resolution · Time management · Communication · Coaching / onboarding · Project coordination

Yours:


#### Labels
- **K3** · `src/lib/chapters/Skills.svelte:11` · role line "Technical · Professional" → Yours: 

---

## 10. Leadership

Activities that contain ": " or ", " are split there into a description and a grey note (for example "Boy Scouts" + "Eagle Scout, 2025"). Keep that punctuation if you want the note column.

### L1 · Leadership row 1
`src/lib/content.ts:135 → leadership[0].item` (also shown on /simple)
> Student Council Representative

Yours:


### L2 · Leadership row 2
`src/lib/content.ts:136 → leadership[1].item` (also shown on /simple)
> Class Officer

Yours:


### L3 · Leadership row 3
`src/lib/content.ts:137 → leadership[2].item` (also shown on /simple)
> FIRST Robotics Programming Team Captain

Yours:


### L4 · Leadership row 4
`src/lib/content.ts:138 → leadership[3].item` (also shown on /simple)
> Chick-fil-A Shift Leader

Yours:


### L5 · Leadership row 5
`src/lib/content.ts:139 → leadership[4].item` (also shown on /simple)
> QuestNav Core Maintainer

Yours:


### L6 · Activity 1
`src/lib/content.ts:143 → activities[0]` (also shown on /simple)
> FIRST Robotics

Yours:


### L7 · Activity 2
`src/lib/content.ts:144 → activities[1]` (also shown on /simple)
> Boy Scouts: Eagle Scout, 2025

Yours:


### L8 · Activity 3
`src/lib/content.ts:145 → activities[2]` (also shown on /simple)
> Tennis

Yours:


### L9 · Activity 4
`src/lib/content.ts:146 → activities[3]` (also shown on /simple)
> National Honor Society

Yours:


### L10 · Activity 5
`src/lib/content.ts:147 → activities[4]` (also shown on /simple)
> Student Council

Yours:


### L11 · Activity 6
`src/lib/content.ts:148 → activities[5]` (also shown on /simple)
> Chi Phi Fraternity

Yours:


### L12 · Activity 7
`src/lib/content.ts:149 → activities[6]` (also shown on /simple)
> Georgia Tech Propulsive Landers, avionics

Yours:


#### Labels
- **L13** · `src/lib/chapters/Bom.svelte:54` · role line "And activities" → Yours: 

---

## 11. Contact

### X1 · What you're seeking
`src/lib/content.ts:13 → person.seeking` (shown after a "Seeking" label with a period added; also shown on /simple as "Seeking ….")
> Software engineering, SoC, chip and PCB design co-ops or internships starting fall 2027

Yours:


### X2 · Simple-view link description
`src/lib/chapters/Contact.svelte:94`
> same content, no animation

Yours:


### X3 · Footer note
`src/lib/chapters/Contact.svelte:99`
> Built with SvelteKit and three.js.

Yours:


#### Labels
- **X4** · `src/lib/chapters/Contact.svelte:68` · "Seeking" → Yours: 
- **X5** · `src/lib/chapters/Contact.svelte:89` · résumé link "Résumé" with "PDF download" → Yours: 
- **X6** · `src/lib/chapters/Contact.svelte:94` · "Simple view" → Yours: 

---

## 12. Simple view only

### V1 · Meta description (/simple)
`src/routes/simple/+page.svelte:39`
> Sean Ernstes: software engineer at Speechify, lead maintainer of QuestNav, and computer engineering student at Georgia Tech. Plain-text résumé.

Yours:


### V2 · PDF note
`src/routes/simple/+page.svelte:63`
> The PDF predates the Speechify role.

Yours:


#### Labels
- **V3** · `src/routes/simple/+page.svelte:36` · browser tab title "Sean Ernstes · Résumé" → Yours: 
- **V4** · `src/routes/simple/+page.svelte:45` · "Simple version" → Yours: 
- **V5** · `src/routes/simple/+page.svelte:46, 154` · "Open the full version" → Yours: 
- **V6** · `src/routes/simple/+page.svelte:62` · "Download résumé (PDF)" → Yours: 
- **V7** · `src/routes/simple/+page.svelte:155` · "Résumé PDF" → Yours: 
