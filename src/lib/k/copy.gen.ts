/**
 * Generated verbatim from COPY.md and COPY-ADD.md by scripts/gen-copy.mjs (one entry per line).
 * Don't edit by hand: change the copy files and regenerate, so the site keeps Sean's exact wording.
 * A 'display' entry is a section's short phrase for its big type moment (### Display in the source).
 */
export type Line = { t: 'h1' | 'h3' | 'p' | 'display'; s: string };
export type PageMeta = { page: string; path: string; title: string; description: string };

export const copy: Record<string, Line[]> = {
	"WELCOME": [
		{
			"t": "p",
			"s": "I'm Sean Ernstes, a computer engineering student at Georgia Tech who writes software for robots and has started designing circuit boards too."
		},
		{
			"t": "p",
			"s": "I'm a software engineer at Speechify. I helped bring its text-to-speech to more platforms and built internal AI tools for the engineering teams. I'm also the lead maintainer of QuestNav, an open-source project that lets robots use a Meta Quest headset to track where they are."
		},
		{
			"t": "p",
			"s": "My Discovery Project is CalcCharger, the first circuit board I've designed. It's a small adapter that would let my graphing calculator charge over USB-C, and I haven't ordered it yet."
		},
		{
			"t": "p",
			"s": "I'm looking for software engineering, SoC, chip and PCB design co-ops or internships starting fall 2027."
		}
	],
	"ABOUT": [
		{
			"t": "p",
			"s": "I got into engineering through FIRST Robotics. I started teaching myself Java in 7th grade on an FTC (FIRST Tech Challenge) team, and picked up WPILib from there. In October 2022 I joined FRC Team 5152 in Otsego, Michigan, and over four seasons I worked up to software lead and wrote our autonomous and vision code. The team qualified for the FIRST World Championship twice in that time."
		},
		{
			"t": "p",
			"s": "Before that, in summer 2022, I was an IT intern at Otsego Public Schools, where four of us set up 2,200+ Chromebooks in eight weeks. I used an Arduino tool that typed the enrollment steps in, which made enrollment about 12 times faster."
		},
		{
			"t": "p",
			"s": "Robotics is also where I found QuestNav. A robot needs to know exactly where it is on the field, and doing that well usually takes expensive sensors and an expert to tune them. I saw a proof of concept on Chief Delphi, the FIRST robotics forum, that used a Meta Quest headset instead, since a VR headset already tracks its own position. I could see right away what it could do for teams."
		},
		{
			"t": "p",
			"s": "I came on as the lead maintainer in February 2025 and designed the pipeline from the headset to the Java library teams put on their robots. FRC teams around the world use it now, and people use it on other robots too."
		},
		{
			"t": "p",
			"s": "What I like most about it is that it doesn't need expensive sensors, and it's cheap enough for a high school team, in both money and experience. Maintaining it also taught me that a lot of the work is around the code, like releases, docs and helping teams when something breaks the night before an event."
		},
		{
			"t": "p",
			"s": "At Speechify I work on getting our text-to-speech into more places, and I build tools that make the engineers' jobs easier. Designing CalcCharger for my Discovery Project is a big part of why I'm looking at hardware roles now too."
		}
	],
	"EXPERIENCE": [
		{
			"t": "h3",
			"s": "Speechify"
		},
		{
			"t": "p",
			"s": "Software Engineer · Remote · Nov 2026 – now"
		},
		{
			"t": "p",
			"s": "I helped bring Speechify's text-to-speech to more platforms, and I built internal AI tooling and automation for the engineering teams."
		},
		{
			"t": "p",
			"s": "I also set up and managed the machines and VMs that tooling runs on."
		},
		{
			"t": "h3",
			"s": "QuestNav"
		},
		{
			"t": "p",
			"s": "Lead Maintainer · Remote · Feb 2025 – now"
		},
		{
			"t": "p",
			"s": "I designed the cross-platform VSLAM pipeline (Unity/C#, Java and Vue) that lets robots use a Meta Quest 3 or 3S to track where they are, and built the GitHub Actions CI/CD that builds and releases it along with its docs."
		},
		{
			"t": "p",
			"s": "The project has 140+ stars, 80+ forks and 400+ commits across 20+ releases, and FRC teams around the world use it in their robot code."
		},
		{
			"t": "h3",
			"s": "FRC Team 5152"
		},
		{
			"t": "p",
			"s": "Software Team Lead · Otsego, MI · Oct 2022 – May 2026"
		},
		{
			"t": "p",
			"s": "I taught myself Java and WPILib, led software across four seasons and trained a team of seven so the work could keep going after I left."
		},
		{
			"t": "p",
			"s": "I programmed our autonomous and vision systems, and in that time the team earned 12+ awards and qualified for the FIRST World Championship twice."
		},
		{
			"t": "h3",
			"s": "Chick-fil-A"
		},
		{
			"t": "p",
			"s": "Manager in Training (Shift Leader) · Kalamazoo, MI · Jul 2023 – Nov 2026"
		},
		{
			"t": "p",
			"s": "I positioned and ran a crew of 15 during peak hours, serving 500+ guests a day while keeping speed of service under five minutes."
		},
		{
			"t": "p",
			"s": "I trained new hires on food safety, and I was the one who sorted out equipment, staffing and order problems during a rush."
		},
		{
			"t": "h3",
			"s": "Otsego Public Schools"
		},
		{
			"t": "p",
			"s": "IT Intern · Otsego, MI · Jun – Aug 2022"
		},
		{
			"t": "p",
			"s": "On a four-person IT team, I helped deploy 2,200+ Chromebooks across five schools in eight weeks and logged every device into a central inventory database."
		},
		{
			"t": "p",
			"s": "I used an Arduino tool that typed the enrollment steps automatically, which made enrollment about 12 times faster."
		}
	],
	"EDUCATION": [
		{
			"t": "h3",
			"s": "Georgia Institute of Technology"
		},
		{
			"t": "p",
			"s": "B.S. Computer Engineering · Jun 2026 – expected 2030 · GPA 4.0"
		},
		{
			"t": "p",
			"s": "Coursework so far includes Digital Systems Design. Object-Oriented Programming is planned for summer 2027."
		},
		{
			"t": "p",
			"s": "Outside of class I'm a member of Chi Phi."
		}
	],
	"SKILLS": [
		{
			"t": "p",
			"s": "Technical"
		},
		{
			"t": "p",
			"s": "Java and WPILib (four seasons of FRC robot code) · Object-oriented programming (Java and C#) · C# and Unity (the QuestNav headset app) · Visual SLAM, sensor fusion and Kalman filtering (how QuestNav tracks a robot) · Computer vision (AprilTags in QuestNav and FRC) · Autonomous systems (FRC autonomous routines) · Protocol Buffers (QuestNav's headset-to-robot messages) · Git and CI/CD (QuestNav's release pipeline) · PCB design in KiCad (CalcCharger) · Database administration"
		},
		{
			"t": "p",
			"s": "Professional"
		},
		{
			"t": "p",
			"s": "Team leadership (trained FRC 5152's software team of seven) · Software project management (QuestNav releases and docs) · Running a shift (a crew of 15 at Chick-fil-A) · Coaching and onboarding (new hires at Chick-fil-A)"
		}
	],
	"LEADERSHIP": [
		{
			"t": "p",
			"s": "Most of what I've led has been student teams, work crews and an open-source community."
		},
		{
			"t": "p",
			"s": "Student Council Representative · 4 years"
		},
		{
			"t": "p",
			"s": "Class Officer · 4 years"
		},
		{
			"t": "p",
			"s": "FIRST Robotics Programming Team Captain · 4 years"
		},
		{
			"t": "p",
			"s": "Chick-fil-A Shift Leader · 3 years"
		},
		{
			"t": "p",
			"s": "QuestNav Lead Maintainer · 2 years"
		},
		{
			"t": "p",
			"s": "Activities"
		},
		{
			"t": "p",
			"s": "FIRST Robotics · Boy Scouts (Eagle Scout, 2025) · Tennis · National Honor Society · Student Council · Chi Phi Fraternity · GT Propulsive Landers (avionics)"
		}
	],
	"CAREER_GOALS": [
		{
			"t": "p",
			"s": "Long term, I want to work in software engineering or in hardware like SoC, chip and PCB design. I haven't picked one yet. QuestNav showed me a cheap headset can do a lot with the right software behind it, and designing CalcCharger got me interested in the board-level design too."
		},
		{
			"t": "p",
			"s": "Here's how I'm planning to get there."
		},
		{
			"t": "p",
			"s": "This year, I'm taking my first computer engineering classes, starting with Digital Systems Design, and working part time as a software engineer at Speechify."
		},
		{
			"t": "p",
			"s": "Next, I want to take more software and hardware courses, like computer architecture, circuits and VLSI. I also plan to keep maintaining QuestNav, since it's where I get the most practice with real users and the bugs they find."
		},
		{
			"t": "p",
			"s": "Starting in fall 2027, I'm looking for co-ops or internships in software engineering, SoC, chip or PCB design. I'd like to use them to try both software and hardware work up close and figure out which one I want to specialize in."
		},
		{
			"t": "p",
			"s": "After that, I want to get involved in undergraduate research in software or chip design and come out of Georgia Tech in 2030 ready for a full-time role in software or hardware engineering."
		}
	],
	"RESUME": [
		{
			"t": "p",
			"s": "You can read my resume here or download the PDF."
		}
	],
	"PROJECTS_INDEX": [
		{
			"t": "p",
			"s": "These are the projects I've worked on so far."
		},
		{
			"t": "h3",
			"s": "CalcCharger (Discovery Project)"
		},
		{
			"t": "p",
			"s": "A small two-layer board I designed so my graphing calculator could charge and connect over USB-C instead of its old Mini-B port."
		},
		{
			"t": "p",
			"s": "Fall 2026"
		},
		{
			"t": "h3",
			"s": "QuestNav"
		},
		{
			"t": "p",
			"s": "Open-source software that lets a robot use a Meta Quest 3 or 3S headset to track where it is. FRC teams use it, and so do people building other robots."
		},
		{
			"t": "p",
			"s": "Feb 2025 – now · lead maintainer"
		},
		{
			"t": "h3",
			"s": "FRC Team 5152 robot software"
		},
		{
			"t": "p",
			"s": "Autonomous and vision code for four seasons of competition robots. I also led and trained the software team."
		},
		{
			"t": "p",
			"s": "Oct 2022 – May 2026 · software team lead"
		}
	],
	"FEATURE_CALCCHARGER": [
		{
			"t": "h1",
			"s": "CalcCharger"
		},
		{
			"t": "p",
			"s": "CalcCharger is a small circuit board I designed so my graphing calculator could charge and connect over USB-C. It's about 26 by 11.3 mm and plugs into the calculator's old Mini-B port. It's my Discovery Project for ECE 1100, and I took it from an idea through two design reviews to fab files, the files a board maker needs to build it. I haven't ordered it yet."
		},
		{
			"t": "h3",
			"s": "The problem"
		},
		{
			"t": "p",
			"s": "My calculator, a TI-Nspire CX II, charges and connects to a computer through a USB Mini-B port. Almost everything else I own uses USB-C, so the calculator needed its own cable, and that cable was never around when the battery was low. I wanted it to use the same cable as everything else, without opening it up."
		},
		{
			"t": "h3",
			"s": "The idea"
		},
		{
			"t": "p",
			"s": "Before this, I was using a cheap USB-C to Mini-B adapter. It stuck straight out of the top of the calculator, and it almost broke the port."
		},
		{
			"t": "p",
			"s": "So I designed a board that sits flat on the calculator instead. It plugs into the Mini-B port on the top edge, a USB-C cable plugs into the board, and nothing sticks out past the calculator's thickness. The goal in my project pitch was to design it, order it, solder it and charge my calculator with it by the end of the semester."
		},
		{
			"t": "h3",
			"s": "The process"
		},
		{
			"t": "p",
			"s": "The circuit is simple on purpose. Power and data run straight from a USB-C receptacle to a vertical Hirose Mini-B plug. Two 5.1 kΩ resistors on the USB-C CC pins tell the charger that a device is connected, so it turns on 5 V. A USBLC6-2 chip protects the lines from static, and two capacitors sit on the 5 V line. There's no regulator, because USB-C gives 5 V on its own, with no negotiation."
		},
		{
			"t": "p",
			"s": "I drew it in KiCad, then put it through two design reviews, one on the schematic and one on the layout. Both checked it against the datasheets and drawings."
		},
		{
			"t": "p",
			"s": "I changed a few things on the board after the reviews. I'd missed a 100 nF capacitor that's supposed to sit next to the protection chip, so I added it. The 5 V pad on the plug is really close to a ground pad, so one solder bridge would short the charger. I kept solder mask between them and made a note to solder that pin last. The footprint I downloaded also had the pins numbered wrong, so I fixed that from Hirose's drawing. Both reviews brought up the stress on the plug, and that's the first thing I'd test on a real board."
		},
		{
			"t": "p",
			"s": "The layout review also caught that the fit was a guess. The layout assumed the port was about 10.5 mm from the calculator's side. When I measured it with a ruler, its center was about 21.7 mm in. So I reshaped the board to put the cable at the calculator's right edge and keep everything inside its half-inch thickness. I exported the fab files on November 9, 2026."
		},
		{
			"t": "h3",
			"s": "The outcome"
		},
		{
			"t": "p",
			"s": "CalcCharger has fab files ready, but I haven't ordered it. A few less-common parts would have made the order very expensive, mostly the Mini-B plug. It's obsolete and Hirose no longer takes orders for it, so only brokers still sell it, and I couldn't find another board-mounted vertical Mini-B plug to swap in."
		},
		{
			"t": "p",
			"s": "So I haven't reached the goal from my pitch yet. Next I'd redesign it around parts that are still being made, like a short Mini-B cable soldered to the board, which the schematic review suggested, and check the plug's orientation and pin 1 on a real part before ordering."
		},
		{
			"t": "h3",
			"s": "What I learned"
		},
		{
			"t": "p",
			"s": "The main skill I picked up is PCB design. I went from reading datasheets and mechanical drawings to a schematic, my own footprint, a two-layer layout and fab files. I also learned what a simple device needs before a USB-C charger will give it 5 V, like the two resistors on the CC pins."
		},
		{
			"t": "p",
			"s": "The bigger lesson was about parts. I knew the plug was obsolete pretty early on, but I didn't realize how much that mattered until I priced the order. Next time I'll check that a part is still being made, and that someone actually has it in stock, before I design around it."
		},
		{
			"t": "p",
			"s": "Formal design reviews were new to me too. Writing every assumption down and having it checked caught the solder bridge risk and the port position before they cost me a board. It was a lot more work than a two-connector board sounds like, and it made me want to keep doing hardware alongside software."
		},
		{
			"t": "h3",
			"s": "Figures"
		},
		{
			"t": "p",
			"s": "Figure 1 · CalcCharger_pcb_top.png"
		},
		{
			"t": "p",
			"s": "The top of the board, rendered in KiCad. U1 is the static protection chip, C1 and C2 are the 5 V capacitors and R1 and R2 are the CC resistors."
		},
		{
			"t": "p",
			"s": "Figure 2 · CalcCharger_pcb_bottom.png"
		},
		{
			"t": "p",
			"s": "The bottom of the board, where both connectors mount. J1 is the USB-C receptacle and J2 is the Mini-B plug that goes into the calculator, and the course number is on the silkscreen."
		},
		{
			"t": "p",
			"s": "Figure 3 · CalcCharger_concept.svg"
		},
		{
			"t": "p",
			"s": "A to-scale drawing of where the board sits on the calculator, based on the port position I measured with a ruler."
		}
	],
	"CONTACT": [
		{
			"t": "p",
			"s": "Email is the best way to reach me."
		},
		{
			"t": "p",
			"s": "Email: seanern@gatech.edu"
		},
		{
			"t": "p",
			"s": "GitHub: https://github.com/SeanErn"
		},
		{
			"t": "p",
			"s": "LinkedIn: https://www.linkedin.com/in/seanernstes"
		},
		{
			"t": "p",
			"s": "Based in Kalamazoo, MI and Atlanta, GA"
		}
	],
	"QUESTNAV_PAGE": [
		{
			"t": "h1",
			"s": "QuestNav"
		},
		{
			"t": "p",
			"s": "QuestNav is open-source software that lets a Meta Quest 3 or 3S strapped to a robot tell the robot where it is. An app on the headset sends the robot its position, and our Java library hands that to the robot code as a normal field position."
		},
		{
			"t": "p",
			"s": "I first saw it as a proof of concept on Chief Delphi, the FIRST robotics forum, and I could tell right away it would help a lot of teams. It made computer vision cheaper and easier to use without much experience. I made my first commits in December 2024, while my FRC team was trying it on our robot, and I came on as the lead maintainer in February 2025."
		},
		{
			"t": "h3",
			"s": "The problem"
		},
		{
			"t": "p",
			"s": "In FRC the robot drives itself for the first part of every match, so the code has to know where the robot is."
		},
		{
			"t": "p",
			"s": "You can count how far the wheels have turned, but wheels slip, and the error just keeps adding up. Cameras that look for the AprilTag markers around the field can fix that, but only when they can actually see them. The more reliable sensors cost a lot and need someone who really knows them to calibrate and tune them, which most high school teams don't have."
		},
		{
			"t": "h3",
			"s": "How it works"
		},
		{
			"t": "p",
			"s": "The Quest already has to track every little movement of your head for VR, or you'd get motion sick. It does that with several cameras and an IMU (the sensor that feels acceleration and rotation). The cameras pick out details in the room and watch how they shift from frame to frame. Put that together with the IMU and the headset can tell how it moved, without any markers on the walls. This is called visual-inertial odometry, or VIO."
		},
		{
			"t": "p",
			"s": "Our app on the headset reads that position up to 120 times a second and sends it to the robot over a wired Ethernet connection using NetworkTables, which is what FRC robots already use to share data. The robot can also send commands back to the headset, like resetting its position."
		},
		{
			"t": "p",
			"s": "The headset only knows how far it's moved from wherever it started, though, and that slowly drifts. So the app also looks for the field's AprilTags. When it sees enough of them, it works out where it is on the field and blends that in with a Kalman filter. That's basically a standard way to combine a fast, smooth estimate with slower measurements that don't drift."
		},
		{
			"t": "p",
			"s": "There's also a web page on the headset for settings and logs, and it can show a live view from the headset's cameras."
		},
		{
			"t": "h3",
			"s": "My part"
		},
		{
			"t": "p",
			"s": "I designed the pipeline the data runs through, from the Unity/C# app on the headset to the Java library on the robot, plus the Vue web interface. The messages between the headset and the robot are defined in Protocol Buffers, so both sides read them the same way."
		},
		{
			"t": "p",
			"s": "In October 2025 I redesigned the web interface. A month later I set up GitHub Actions to build the headset app, the library, the web interface and the docs together and put out releases on its own. I wanted that because the headset app and the Java library have to be on the same version to work together, and building them in one place makes it hard to ship one without the other."
		},
		{
			"t": "p",
			"s": "In September 2026 I added AprilTag support. It shipped in a beta release, and I'm still fixing the bugs teams find in it."
		},
		{
			"t": "h3",
			"s": "Where it's going"
		},
		{
			"t": "p",
			"s": "People have started using it on robots outside FRC too, mostly because the headset is cheap and easy to buy, and QuestNav is easy to use."
		},
		{
			"t": "p",
			"s": "The next big change is on the FRC side. In 2027, FRC robots move to a new controller called SystemCore and to the 2027 version of WPILib (the library teams program their robots with). I'm adding support for that while keeping one headset app that works with both 2026 and 2027 robots. It's built, but nobody has tested it on a real SystemCore yet."
		},
		{
			"t": "display",
			"s": "Wheels slip"
		},
		{
			"t": "h3",
			"s": "Figures"
		},
		{
			"t": "p",
			"s": "Figure 2 · QuestNav5152CloseUp.webp"
		},
		{
			"t": "p",
			"s": "A Quest 3S strapped into a red mount on my team's robot. Photo by FRC Team 5152."
		},
		{
			"t": "p",
			"s": "Figure 4 · How the pose is built"
		},
		{
			"t": "p",
			"s": "Headset tracking and AprilTag sightings going into the Kalman filter, and the result going to the robot."
		}
	],
	"FRC5152_PAGE": [
		{
			"t": "h1",
			"s": "FRC Team 5152 robot code"
		},
		{
			"t": "p",
			"s": "FRC Team 5152, the Alotobots, is a FIRST Robotics Competition team in Otsego, Michigan. I started teaching myself Java in 7th grade on an FTC (FIRST Tech Challenge) team, then joined 5152 in October 2022 and stayed until May 2026, which covered the 2023 through 2026 seasons. I wrote robot code in all four, was the programming team captain for all four and finished as software team lead. Our code is public on the team's GitHub."
		},
		{
			"t": "h3",
			"s": "The team"
		},
		{
			"t": "p",
			"s": "I trained a software team of seven, and most of what I did as lead was helping them get good enough to not need me."
		},
		{
			"t": "p",
			"s": "The 12+ awards we won in those four years and our two FIRST World Championship qualifications came from the whole team, not just the code."
		},
		{
			"t": "h3",
			"s": "The code"
		},
		{
			"t": "p",
			"s": "Everything is in Java, built on WPILib, the standard library FRC teams use to program their robots. Starting with the 2025 season, each robot's code was built on a template I started for the team, so a new season begins with the drive code, vision and logging already working instead of a blank project."
		},
		{
			"t": "p",
			"s": "The robots drove on swerve modules, where each wheel steers on its own, so the robot can drive one way while facing another."
		},
		{
			"t": "p",
			"s": "For autonomous we used PathPlanner, which plans a smooth path between points on the field and follows it. The vision code used PhotonVision cameras for two jobs. One was finding AprilTags to work out the robot's position. The other was spotting game pieces, so the robot could turn toward one or drive to it on its own. In 2025 and 2026 the robot also ran QuestNav alongside the AprilTag cameras."
		},
		{
			"t": "p",
			"s": "Each piece of hardware sits behind an interface with a real version and a simulated version, so most of the code can run on a laptop before the robot exists. There's also an LED subsystem that tells the drivers things at a glance, like whether the robot is holding a game piece or it's time to climb."
		},
		{
			"t": "h3",
			"s": "Seasons"
		},
		{
			"t": "p",
			"s": "2023 · Charged Up"
		},
		{
			"t": "p",
			"s": "My first FRC season, and I was still learning Java and WPILib. The robot had PhotonVision and a Limelight camera, and some of its autonomous routines used vision."
		},
		{
			"t": "p",
			"s": "2024 · Crescendo"
		},
		{
			"t": "p",
			"s": "The robot had autonomous routines that scored several notes (the foam rings used as game pieces that season), and an intake that used a Limelight camera to find them."
		},
		{
			"t": "p",
			"s": "2025 · Reefscape"
		},
		{
			"t": "p",
			"s": "The first season on my template, and the one where I wrote the most code. The robot could line itself up to score and move its elevator and wrist to each scoring height. It could also climb. It was our first robot to run QuestNav."
		},
		{
			"t": "p",
			"s": "2026 · Rebuilt"
		},
		{
			"t": "p",
			"s": "My last season. The robot had a turret and a shooter, and its autonomous routines shot and then climbed. By then a lot of the code was written by the rest of the team, which was the goal."
		},
		{
			"t": "h3",
			"s": "What I learned"
		},
		{
			"t": "p",
			"s": "The biggest thing was writing code for other people to change. My first robot code only had to work. By the end it had to make sense to someone who joined that fall, so I cared a lot more about structure, names and docs."
		},
		{
			"t": "p",
			"s": "Simulation changed how we worked. Testing autonomous on a laptop meant the programmers weren't stuck waiting on the robot, and our time with the real robot went to tuning instead of fixing crashes."
		},
		{
			"t": "p",
			"s": "Running QuestNav on our robot helped with maintaining it too. A lot of the problems other teams reported were ones I'd already run into in our shop."
		},
		{
			"t": "display",
			"s": "Writing code for other people to change"
		},
		{
			"t": "h3",
			"s": "Figures"
		},
		{
			"t": "p",
			"s": "Figure 5 · How the code is split"
		},
		{
			"t": "p",
			"s": "A subsystem, its hardware interface, and the real and simulated versions behind it."
		}
	],
	"GEORGIATECH": [
		{
			"t": "p",
			"s": "I started at Georgia Tech in June 2026 in computer engineering. I picked it over computer science because I already knew a lot of software, and I wanted to challenge myself with something new."
		},
		{
			"t": "p",
			"s": "I have a 4.0 so far, though it's still early."
		},
		{
			"t": "display",
			"s": "Challenge myself with something new"
		}
	],
	"PROJECTS_INDEX_UPDATES": [
		{
			"t": "h3",
			"s": "QuestNav"
		},
		{
			"t": "p",
			"s": "Uses the tracking in a Meta Quest 3 or 3S to tell a robot where it is on the field. Built for FIRST teams and now used on other robots too. AprilTag support added in September 2026."
		},
		{
			"t": "p",
			"s": "Lead maintainer since Feb 2025"
		},
		{
			"t": "h3",
			"s": "FRC Team 5152 robot software"
		},
		{
			"t": "p",
			"s": "Java robot code for four FRC seasons, from Charged Up in 2023 to Rebuilt in 2026, with swerve drive, autonomous paths from PathPlanner, and localization from AprilTags and QuestNav."
		},
		{
			"t": "p",
			"s": "Oct 2022 – May 2026 · software team lead"
		}
	]
};

/** COPY.md's META: page titles and meta descriptions. */
export const meta: PageMeta[] = [
	{
		"page": "Home",
		"path": "/",
		"title": "Sean Ernstes",
		"description": "Sean Ernstes is a computer engineering student at Georgia Tech, a software engineer at Speechify and the lead maintainer of QuestNav."
	},
	{
		"page": "About",
		"path": "/about",
		"title": "About · Sean Ernstes",
		"description": "How Sean Ernstes got from FIRST Robotics to QuestNav, Speechify and computer engineering at Georgia Tech."
	},
	{
		"page": "Experience",
		"path": "/experience",
		"title": "Experience · Sean Ernstes",
		"description": "Sean Ernstes' work at Speechify, QuestNav, FRC Team 5152, Chick-fil-A and Otsego Public Schools."
	},
	{
		"page": "Projects",
		"path": "/projects",
		"title": "Projects · Sean Ernstes",
		"description": "Projects by Sean Ernstes, including the CalcCharger Discovery Project and QuestNav."
	},
	{
		"page": "Discovery Project",
		"path": "/projects/calccharger",
		"title": "CalcCharger · Sean Ernstes",
		"description": "CalcCharger, a small USB-C board for a graphing calculator, from the first idea through two design reviews to fab files."
	},
	{
		"page": "Career Goals",
		"path": "/career-goals",
		"title": "Career Goals · Sean Ernstes",
		"description": "Where Sean Ernstes wants to go in software engineering or SoC, chip and PCB design, and the steps from here to there."
	},
	{
		"page": "Resume",
		"path": "/resume",
		"title": "Resume · Sean Ernstes",
		"description": "View or download Sean Ernstes' resume as a PDF."
	},
	{
		"page": "Contact",
		"path": "/contact",
		"title": "Contact · Sean Ernstes",
		"description": "How to reach Sean Ernstes by email, GitHub or LinkedIn."
	}
];

/** COPY-ADD.md's META_ADD: titles and descriptions for the added project pages. */
export const metaAdd: PageMeta[] = [
	{
		"page": "QuestNav",
		"path": "/projects/questnav",
		"title": "QuestNav · Sean Ernstes",
		"description": "How QuestNav uses a Meta Quest headset to track a robot's position, and Sean Ernstes' part in it as lead maintainer."
	},
	{
		"page": "FRC Team 5152",
		"path": "/projects/frc-5152",
		"title": "FRC Team 5152 · Sean Ernstes",
		"description": "Sean Ernstes' work on FRC Team 5152's robot code over four seasons, and what leading its software team was like."
	}
];
