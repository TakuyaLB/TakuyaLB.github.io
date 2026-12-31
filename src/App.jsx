import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Github,
  Linkedin,
  BookOpen,
  FileText,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

/* ---------------- CAROUSEL ---------------- */
const Carousel = ({ items, renderItem, interval = 4500 }) => {
  const scrollerRef = useRef(null);
  const pausedRef = useRef(false);
  const resumeTimer = useRef(null);
  const activeRef = useRef(0);
  const stopsRef = useRef([0]);

  const [stops, setStops] = useState([0]);
  const [active, setActive] = useState(0);

  // Work out the scroll positions the carousel can rest at
  const measure = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = Math.max(el.scrollWidth - el.clientWidth, 0);
    const positions = [];
    Array.from(el.children).forEach((child) => {
      const pos = Math.min(child.offsetLeft, max);
      if (!positions.some((p) => Math.abs(p - pos) < 4)) positions.push(pos);
    });
    const result = positions.length ? positions : [0];
    stopsRef.current = result;
    setStops(result);
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure, items.length]);

  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const goTo = useCallback((i) => {
    const el = scrollerRef.current;
    const target = stopsRef.current[i];
    if (!el || target === undefined) return;
    el.scrollTo({ left: target, behavior: "smooth" });
  }, []);

  const next = useCallback(() => {
    goTo((activeRef.current + 1) % stopsRef.current.length);
  }, [goTo]);

  const prev = useCallback(() => {
    const n = stopsRef.current.length;
    goTo((activeRef.current - 1 + n) % n);
  }, [goTo]);

  // Track which stop we're currently at (also updates when the user swipes)
  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    let closest = 0;
    let best = Infinity;
    stopsRef.current.forEach((pos, i) => {
      const d = Math.abs(pos - el.scrollLeft);
      if (d < best) {
        best = d;
        closest = i;
      }
    });
    setActive(closest);
  };

  // Auto-advance every few seconds (paused while hovering / touching)
  useEffect(() => {
    const id = setInterval(() => {
      if (!pausedRef.current && stopsRef.current.length > 1) next();
    }, interval);
    return () => clearInterval(id);
  }, [interval, next]);

  const pause = () => {
    clearTimeout(resumeTimer.current);
    pausedRef.current = true;
  };
  const resume = (delay = 0) => {
    clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => {
      pausedRef.current = false;
    }, delay);
  };

  const showControls = stops.length > 1;

  return (
    <div
      className="relative"
      onMouseEnter={pause}
      onMouseLeave={() => resume(0)}
      onTouchStart={pause}
      onTouchEnd={() => resume(5000)}
    >
      <style>{`.carousel-scroller::-webkit-scrollbar{display:none}`}</style>

      <div
        ref={scrollerRef}
        onScroll={handleScroll}
        className="carousel-scroller relative flex gap-4 overflow-x-auto snap-x snap-mandatory"
        style={{ scrollbarWidth: "none" }}
      >
        {items.map((item, i) => (
          <div
            key={item.id ?? i}
            className="flex-none snap-start basis-[72%] sm:basis-[calc((100%_-_1rem)/2)] md:basis-[calc((100%_-_2rem)/3)]"
          >
            {renderItem(item, i)}
          </div>
        ))}
      </div>

      {showControls && (
        <>
          {/* Subtle arrows */}
          <button
            onClick={prev}
            aria-label="Previous"
            className="absolute left-1 top-[40%] -translate-y-1/2 p-1 rounded-full bg-white/70 text-gray-500 opacity-60 hover:opacity-100 hover:text-gray-900 shadow-sm transition"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={next}
            aria-label="Next"
            className="absolute right-1 top-[40%] -translate-y-1/2 p-1 rounded-full bg-white/70 text-gray-500 opacity-60 hover:opacity-100 hover:text-gray-900 shadow-sm transition"
          >
            <ChevronRight size={18} />
          </button>

          {/* Dots */}
          <div className="flex justify-center gap-2 mt-3">
            {stops.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`w-2 h-2 rounded-full transition-colors ${
                  i === active
                    ? "bg-gray-600"
                    : "bg-gray-300 hover:bg-gray-400"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

/* ---------------- PORTFOLIO ---------------- */
const Portfolio = () => {
  const [currentPage, setCurrentPage] = useState("home");
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedExperienceTab, setSelectedExperienceTab] =
    useState("animo-robotics");

  const featuredWork = [
    {
      id: 1,
      title: "Legged Robotics",
      image: "/work/crawler_exploded.png",
      projectId: 1,
    },
    {
      id: 2,
      title: "VR Teleoperation",
      image: "/work/VR_teleop_interface.png",
      projectId: 2,
    },
    {
      id: 3,
      title: "Space Robotics",
      image: "/work/ADSS_isaac_sim.png",
      projectId: 3,
    },
    {
      id: 4,
      title: "Drone Systems",
      image: "/work/ICON_drone_CAD.png",
      projectId: 4,
    },
  ];

  const projects = [
    {
      id: 1,
      title: "The Crawler",
      description: "Robotic Studio Project",
      fullDescription: "This was our submission for the Fall 2025 iteration of Professor Hod Lipson's Robotic Studio class. We were provided with a servo kit and given complete design freedom to design and make any legged robot. We decided on a spider-like design, using two arms, each with a klann linkage driving a legged geartrain. We went for the extra credit on this project, using MuJoCo simulation and reinforcement learning to get the robot to crabwalk without using the geartrain. Check out the journey video below to see the results!",
      image: "/images/crawler.jpeg",
      youtubeId: "ApJUsBR98f8",
      codeLink: "https://github.com/TakuyaLB/Crawler_code",
      docsLink: "/crawler_logs.pdf",
    },
    {
      id: 2,
      title: "VR Teleoperation Framework",
      description: "IEEE CASE 2025 Publication",
      fullDescription: "This was a full framework for robotic teleoperation on systems designed for both locomotion and manipulation (loco-manipulation). The physical setup we used consisted of an Emika Franka manipulator attached to a Summit-XL mobile base, all controlled from a PC via Meta Quest 2 VR headset. After using a standard interface to drive the base to the site of the manipulation task, the manipulator uses the camera on the end effector to take pictures of the scene from various angles, sending the images with their respective camera positions to the PC. The PC uses these to generate a gaussian splat (3D model) of the scene. This 3D model and a URDF of the manipulator are exported into the Unity VR interface which the user interacts with via the Meta Quest 2. The user uses the novel VR interface to teleoperate the Franka arm via the one-to-one scene reconstruction in Unity. This effectiveness of this system was verified via numerous tests and a thorough user study. There is much room for future expansion, mostly in speeding up the model generation to real-time and applying this system to other setups such as a quadruped-based systems.",
      image: "/images/VR_teleop.jpg",
      youtubeId: "0sInd-0x-YA",
      codeLink: "https://github.com/RPL-CS-UCL/unity_meta_quest_ros",
      paperPdf: "https://arxiv.org/pdf/2504.15229",
    },
    {
      id: 3,
      title: "Autonomous Robotic-Arm Docking System for Spacecraft",
      description: "Intro to Human Spaceflight Project",
      fullDescription: "As space becomes more industrialized, Spacecraft docking remains one of the most precision-demanding operations in human spaceflight, traditionally relying on autonomous guidance, navigation, and control (GNC) systems that consume significant propellant and offer limited abort authority. This paper presents the design and development of an autonomous robotic-arm docking system intended to complement, not replace, the NASA International Docking System Standard (IDSS). Building on the heritage of the Androgynous Peripheral Attach System (APAS) and the Low Impact Docking System (LIDS), the proposed system introduces a Revolute-Prismatic-Revolute (RPR) manipulator arm mounted to the docking port of the host spacecraft, capable of capturing and aligning an approaching vehicle with enhanced control authority and reduced propellant dependence. The system integrates the novel application of safety-constrained reinforcement learning trained in NVIDIA Isaac Sim to achieve robust, adaptive docking behavior transferable from simulation to physical hardware. A prototype implementation using NEMA 17 stepper motors, LX-16A bus servos, a linear actuator, and a Teensy 4.0 serves as the experimental testbed. Results from simulation training demonstrate convergent reward accumulation, validating the reinforcement learning approach prior to hardware deployment. This work addresses critical gaps in current docking infrastructure, including safe abort capability, compatibility across emerging commercial platforms, and reduced reliance on spacecraft GNC during terminal approach.",
      image: "/images/ADSS_CAD_visible.png",
      youtubeId: "N9cWFjqj4js",
      docsLink: "/AERO4810__ADSS.pdf",
    },
    {
      id: 4,
      title: "Drone-Based Ultrasonic Screw Inspection",
      description: "ICON Lab Project",
      fullDescription: "As part of the Columbia University Intelligent Construction (ICON) lab, we developed an autonomous drone-based robotic system to inspect the structural integrity of screws and bolts in civil infrastructure, particularly bridges. We implemented an Incremental Nonlinear Dynamic Inversion (INDI) controller enhanced with Reinforcement Learning (RL) for precise flight control and positioning. We designed and integrated a robotic manipulator to establish contact between the ultrasonic transducer and the targeted fastener. This is to then analyze reflected ultrasonic signals to detect potential internal defects and structural degradation through nondestructive testing (NDT). This would enable reliable, repeatable inspections in difficult-to-access locations while reducing manual intervention and improving safety and efficiency.",
      image: "/images/ICON_drone_assembly_2_cropped.png",
      youtubeId: "b01Ld2L8WVw",
      codeLink: "https://github.com/TakuyaLB/ICON_drone",
    },
    {
      id: 5,
      title: "ECM Machine",
      description: "Advanced Manufacturing Project",
      fullDescription: "Team project to design and build a 1 dimensional ECM machine, using electrolysis to drill into aluminum workpieces. I focused on designing the stepper motor circuit on KiCAD, using an Arduino to move the tool at a calculated material removal rate. This also involved implemented safety protocols including an E-stop, fusing strategy and power supply bench validation.",
      image: "/images/ECM_machine.jpg",
      codeLink: "https://github.com/TakuyaLB/Advanced-Manufacturing-ECM/tree/main",
      docsLink: "https://docs.google.com/document/d/17x1_j_-dw3UFRonSccUwcB03QhM848My/edit?usp=sharing&ouid=100379280498855417303&rtpof=true&sd=true",
    },
    {
      id: 6,
      title: "Pollution Machine Learning",
      description: "Scientific Reports Publication",
      fullDescription: "This project was on using superstatistics and interpretable machine learning to investigate pollution in the river Thames, collaborating with Dr Benjamin Schaefer at the Karlsruhe Institute of Technology. We used dissolved oxygen levels as our pollution statistic, using gradient-boosting trees and SHAP values for interpretability and transformers for forecasting. I focused on the interpretability aspect of this project, attempting many different frameworks and methods before settling on the Light Gradient Boosting Machine for regression and SHapley Additive exPlanations to find feature importances.",
      image: "/images/pollution_ML.png",
      codeLink: "https://github.com/hurst0415/Water-quality-analysis-for-the-Thames-River",
      paperPdf: "https://www.nature.com/articles/s41598-024-72084-w",
    },
  ];

  const publications = [
    { title: "Immersive Teleoperation Framework for Locomanipulation Tasks", authors: "Takuya Boehringer, Jonathan Embley-Riches, Karim Hammoud, Valerio Modugno, Dimitrios Kanoulas", venue: "IEEE CASE 2025", link: "https://arxiv.org/pdf/2504.15229" },
    { title: "Analyzing spatio-temporal dynamics of dissolved oxygen for the River Thames using superstatistical methods and machine learning", authors: "Hankun He, Takuya Boehringer, Benjamin Schaefer, Kate Heppell, Christian Beck", venue: "Scientific Reports 2024", link: "https://www.nature.com/articles/s41598-024-72084-w" },
  ];

  /* ---------------- HOME ---------------- */
  const renderHome = () => {
    const itemVariants = {
      hidden: { opacity: 0, y: 20 },
      visible: (i = 1) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.15, duration: 0.5 },
      }),
    };

    return (
      <motion.div
        key="home"
        className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-start md:gap-8 text-center md:text-left"
        initial="hidden"
        animate="visible"
        variants={{ hidden: {}, visible: {} }}
      >
        {/* Left column */}
        <motion.div
          custom={0}
          variants={itemVariants}
          className="flex flex-col items-center md:items-start mb-8 md:mb-0 md:w-60 md:shrink-0"
        >
          <div className="max-w-[200px] md:max-w-[240px] rounded-lg overflow-hidden mb-4">
            <img
              src="/images/profile.jpg"
              alt="Takuya Boehringer"
              className="w-full h-auto object-cover"
            />
          </div>

          <motion.h1
            custom={2}
            variants={itemVariants}
            className="text-2xl md:text-3xl font-semibold mb-1"
          >
            Takuya Boehringer
          </motion.h1>

          <motion.p
            custom={3}
            variants={itemVariants}
            className="text-gray-600 mb-6"
          >
            MS Mechanical Engineering Student at Columbia University
          </motion.p>

          <motion.div
            custom={4}
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-3 mt-2"
          >
            {[
              {
                icon: Linkedin,
                label: "LinkedIn",
                href: "https://www.linkedin.com/in/takuya-boehringer/",
                hover: "hover:text-blue-600",
              },
              {
                icon: Github,
                label: "GitHub",
                href: "https://github.com/TakuyaLB",
                hover: "hover:text-gray-900",
              },
              {
                icon: BookOpen,
                label: "Google Scholar",
                href: "https://scholar.google.com/citations?user=Cj-m--kAAAAJ&hl=de&oi=ao",
                hover: "hover:text-blue-600",
              },
              {
                icon: FileText,
                label: "CV",
                href: "/Takuya_CV_Master.pdf",
                hover: "hover:text-red-600",
              },
            ].map(({ icon: Icon, label, href, hover }, i) => (
              <a
                key={i}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center gap-3 text-gray-600 transition-colors ${hover}`}
              >
                <Icon size={20} />
                <span className="text-sm font-medium">{label}</span>
              </a>
            ))}
          </motion.div>
        </motion.div>

        {/* Right column (min-w-0 stops the carousel from stretching the layout) */}
        <motion.div
          custom={4}
          variants={itemVariants}
          className="min-w-0 md:flex-1 text-gray-700 leading-relaxed"
        >
          {/* ---- AFFILIATION LOGOS ---- */}
          <div className="flex justify-center items-center gap-12 mb-8">
            <img
              src="/images/rpl-logo.png"
              alt="UCL Robotics and Perception Lab"
              className="h-24 md:h-32 lg:h-36 max-w-[340px] object-contain"
            />
            <img
              src="/images/columbia_engineering_logo.jpg"
              alt="Columbia Engineering"
              className="h-24 md:h-32 lg:h-36 max-w-[340px] object-contain"
            />
          </div>

          <p className="mb-4">
            Welcome to my portfolio! I am a mechanical engineering master's student at Columbia University, on the robotics and control track.
          </p>

          <p>
            My background is in computer science, having published work on teleoperation systems and with experience in machine learning. However, my skills now encompass a much broader spectrum of the field of robotics, from mechanical design, mechatronics and control all the way up to perception, simulation and reinforcement learning. I have two specific interests; humanoids and the applications of robotics to extreme environments. I have experience in both legged locomotion and manipulation, and humanoids are the one type of robot where I can apply my broad set of skills to exciting advancements in both tasks. For extreme environments, I am focused on space and underwater. From space-specific manipulators and lunar rovers to ROVs and underwater drones, I am looking to explore how robots can operate in the toughest environments known to man.
          </p>

          <div className="w-full border-t border-gray-200 my-6" />

          {/* Selected Work (carousel) */}
          <motion.div
            custom={5}
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className="mt-8"
          >
            <h2 className="text-lg font-semibold mb-4">Selected Work</h2>

            <Carousel
              items={featuredWork}
              renderItem={(work) => (
                <div
                  onClick={() => {
                    setSelectedProject(
                      projects.find((p) => p.id === work.projectId)
                    );
                    setCurrentPage("project-detail");
                  }}
                  className="group cursor-pointer overflow-hidden rounded-lg border hover:shadow-md transition"
                >
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={work.image}
                      alt={work.title}
                      className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>

                  <div className="p-2 text-sm text-gray-700 font-medium">
                    {work.title}
                  </div>
                </div>
              )}
            />
          </motion.div>

          <div className="w-full border-t border-gray-200 my-6" />

          <div className="w-full flex flex-col items-center md:items-start">
            <h2 className="text-lg font-semibold mb-3">Research Interests</h2>
            <ul className="list-disc list-inside space-y-1 text-left">
              <li>Humanoids</li>
              <li>Space Robotics</li>
              <li>Underwater Robotics</li>
              <li>Autonomous Vehicles</li>
            </ul>
          </div>
        </motion.div>
      </motion.div>
    );
  };

  /* ---------------- PROJECTS ---------------- */
  const renderProjects = () => (
    <motion.div
      key="projects"
      className="max-w-5xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h1 className="text-2xl font-semibold mb-6">Projects</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map((project) => (
          <div
            key={project.id}
            className="group relative border rounded-lg overflow-hidden cursor-pointer h-[250px] md:h-[280px] hover:shadow-lg transition"
            onClick={() => {
              setSelectedProject(project);
              setCurrentPage("project-detail");
            }}
          >
            {/* Project image */}
            <img
              src={project.image}
              alt={project.title}
              className="w-full h-full object-cover"
            />

            {/* Bottom hover overlay */}
            <div
              className="
                absolute bottom-0 left-0 w-full
                bg-white/90 backdrop-blur
                px-4 py-3
                opacity-100 md:opacity-0
                translate-y-0 md:translate-y-2
                transition-all duration-300 ease-out
                md:group-hover:opacity-100
                md:group-hover:translate-y-0
              "
            >
              <h3 className="font-semibold text-gray-900 mb-1">
                {project.title}
              </h3>
              <p className="text-sm text-gray-600">
                {project.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );

  /* ---------------- PUBLICATIONS ---------------- */
  const renderPublications = () => (
    <motion.div
      key="publications"
      className="max-w-3xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h1 className="text-2xl font-semibold mb-6">Publications</h1>
      <div className="space-y-4">
        {publications.map((pub, i) => (
          <a
            key={i}
            href={pub.link}
            className="block border-b pb-3 hover:shadow-md transition"
          >
            <h3 className="font-semibold">{pub.title}</h3>
            <p className="text-sm">{pub.authors}</p>
            <p className="text-sm italic text-gray-500">{pub.venue}</p>
          </a>
        ))}
      </div>
    </motion.div>
  );

  /* ---------------- PROFESSIONAL EXPERIENCE ---------------- */
  const renderProfessionalExperience = () => (
    <motion.div
      key="professional-experience"
      className="max-w-3xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h1 className="text-2xl font-semibold mb-6">
        Professional Experience
      </h1>

      <div className="flex gap-2 border-b mb-6">
        <button
          onClick={() => setSelectedExperienceTab("animo-robotics")}
          className={`px-4 py-2 text-sm font-medium border-b-2 transition ${
            selectedExperienceTab === "animo-robotics"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-600 hover:text-gray-900"
          }`}
        >
          Animo Robotics · May–July 2026
        </button>
      </div>

      {selectedExperienceTab === "animo-robotics" && (
        <article>
          <h2 className="text-3xl font-semibold mb-3">
            Teaching a robot where to scoop
          </h2>
          <p className="text-gray-600 mb-6">
            Food perception for a robotic food-prep cell at Animo Robotics.
          </p>
          <p className="text-gray-700 mb-6">
            A tray of rice has no fixed shape, and every scoop changes it. For
            each pick, the robot needs to know where to scoop next and how high
            the food is at that point.
          </p>

          <figure className="mb-8">
            <div className="grid gap-4 sm:grid-cols-3">
              {[
                ["rice_pointcloud1.webp", "Rice point cloud, view 1"],
                ["rice_pointcloud2.webp", "Rice point cloud, view 2"],
                ["rice_pointcloud3.webp", "Rice point cloud, view 3"],
              ].map(([file, alt]) => (
                <img
                  key={file}
                  src={`/animo/rice_pointcloud/${file}`}
                  alt={alt}
                  className="w-full rounded-lg"
                />
              ))}
            </div>
            <figcaption className="text-sm text-gray-500 mt-2">
              Rice point clouds from three views, showing the tray shape and
              food surface.
            </figcaption>
          </figure>

          <h3 className="text-xl font-semibold mb-3">What it had to do</h3>
          <ul className="list-disc pl-6 space-y-2 text-gray-700 mb-8">
            <li>
              Locate the next scoop to within ±2.5 cm across the tray and ±1.5
              cm in height.
            </li>
            <li>
              Use less than 2 seconds of camera frames and under 100 ms of
              compute.
            </li>
            <li>Work with the lights on or off.</li>
          </ul>

          <h3 className="text-xl font-semibold mb-3">
            From depth frames to a robot pose
          </h3>
          <ol className="list-decimal pl-6 space-y-3 text-gray-700 mb-8">
            <li>
              <strong>Calibrate once.</strong> Record the empty tray’s depth,
              its corners and the camera-to-robot transform. Mismatched
              calibrations are rejected.
            </li>
            <li>
              <strong>Build a height map.</strong> Project each pixel inside the
              tray into tray coordinates, subtract the floor and smooth out
              noise.
            </li>
            <li>
              <strong>Choose the pick.</strong> Fit a cylinder the size of the
              scoop at each grid cell. Among the tallest fits, take the shortest
              reach.
            </li>
            <li>
              <strong>Move in robot coordinates.</strong> Map the tray position
              into the robot’s frame using the taught corners.
            </li>
          </ol>
          <p className="text-gray-700 mb-8">
            Height is measured against the stored floor, not sensed live. If the
            table moves, the system needs recalibrating.
          </p>

          <h3 className="text-xl font-semibold mb-3">How accurate was it?</h3>
          <p className="text-gray-700 mb-4">
            I placed markers at random positions and heights and compared the
            camera’s height reading with a manual measurement. The test
            dashboard used a strict ±8 mm pass band, tighter than the ±15 mm
            requirement.
          </p>
          <div className="overflow-x-auto mb-6">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 pr-4">Test</th>
                  <th className="text-left py-2 pr-4">Points</th>
                  <th className="text-left py-2 pr-4">RMS height error</th>
                  <th className="text-left py-2">Within ±8 mm</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Pellets, pan 1", "27", "12.5 mm", "10 of 27"],
                  ["Pellets, pan 2", "27", "14.4 mm", "11 of 27"],
                  ["Rice", "10", "17.4 mm", "3 of 10"],
                  ["Coleslaw", "10", "13.4 mm", "4 of 10"],
                  ["In the dark", "10", "10.6 mm", "4 of 10"],
                  ["Second robot", "10", "10.6 mm", "6 of 10"],
                ].map((row) => (
                  <tr key={row[0]} className="border-b">
                    {row.map((cell, i) => (
                      <td key={i} className="py-2 pr-4 whitespace-nowrap">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <figure className="mb-8">
            <img
              src="/animo/animo-food-perception-2.jpg"
              alt="Height error plotted against position and true height, with error maps of two pans"
              className="w-full rounded-lg"
            />
            <figcaption className="text-sm text-gray-500 mt-2">
              Pellet tests: error against position and height (top), and where
              in each pan the camera read low (blue) or high (red).
            </figcaption>
          </figure>
          <p className="text-gray-700 mb-8">
            The largest outliers tended to appear at low food heights, often
            reading about 25 mm high. Darkness did not noticeably hurt the
            infrared stereo depth.
          </p>

          <h3 className="text-xl font-semibold mb-3">Changing cameras</h3>
          <p className="text-gray-700 mb-8">
            I moved the system from an Intel RealSense to an Orbbec Gemini 330
            series camera and compared them side by side on a pan of pellets.
            The Orbbec was generally more accurate, with fewer outliers and a
            wider view. It also needed less filtering, so sharp grooves and
            edges survived.
          </p>

          <h3 className="text-xl font-semibold mb-3">
            Tracking the conveyor belt
          </h3>
          <p className="text-gray-700 mb-4">
            This part was still in progress when I wrote these notes. The goal
            was to follow a belt of unknown shape and colour to within ±5 mm,
            even as it moved.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
            <li>
              ArUco markers define the belt’s depth plane during calibration.
            </li>
            <li>
              FastSAM segments the belt, and point-cloud registration (ICP)
              tracks its position at about 2 Hz.
            </li>
            <li>
              Doubtful fits are rejected and the last good pose is held.
            </li>
            <li>
              Strong light from one side washed out the markers. Stepping
              through exposure levels until they were detected, with the depth
              sensor as backup, kept the difference between one-sided and even
              lighting to about 5 mm or less.
            </li>
          </ul>
        </article>
      )}
    </motion.div>
  );

  /* ---------------- PROJECT DETAIL ---------------- */
  const renderProjectDetail = () => (
    <motion.div
      key="project-detail"
      className="max-w-3xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <button
        onClick={() => {
          setSelectedProject(null);
          setCurrentPage("projects");
        }}
        className="text-blue-600 mb-4"
      >
        ← Back to Projects
      </button>

      <h1 className="text-2xl font-semibold mb-4">
        {selectedProject.title}
      </h1>

      <img
        src={selectedProject.image}
        alt={selectedProject.title}
        className="w-full rounded-lg mb-4"
      />

      <p className="text-gray-700 mb-8">
        {selectedProject.fullDescription}
      </p>

      {/* ---- YOUTUBE VIDEO ---- */}
      {selectedProject.youtubeId && (
        <div className="mt-10">
          <h2 className="text-lg font-semibold mb-3">Demo Video</h2>
          <div className="relative w-full aspect-video rounded-lg overflow-hidden border">
            <iframe
              src={`https://www.youtube.com/embed/${selectedProject.youtubeId}?rel=0&modestbranding=1`}
              title="Project demo"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute top-0 left-0 w-full h-full"
            />
          </div>
        </div>
      )}

      {/* ---- CODE / DOCS / PAPER LINKS ---- */}
      {(selectedProject.codeLink ||
        selectedProject.docsLink ||
        selectedProject.paperPdf) && (
        <div className="mt-12 flex flex-wrap gap-4">
          {selectedProject.codeLink && (
            <a
              href={selectedProject.codeLink}
              target="_blank"
              rel="noopener noreferrer"
              className="
                inline-flex items-center gap-2
                px-5 py-2.5
                border rounded-lg
                text-sm font-medium
                text-gray-700
                hover:text-black
                hover:border-gray-400
                hover:-translate-y-0.5
                transition
              "
            >
              <Github size={18} />
              Code
            </a>
          )}

          {selectedProject.docsLink && (
            <a
              href={selectedProject.docsLink}
              target="_blank"
              rel="noopener noreferrer"
              className="
                inline-flex items-center gap-2
                px-5 py-2.5
                border rounded-lg
                text-sm font-medium
                text-gray-700
                hover:text-black
                hover:border-gray-400
                hover:-translate-y-0.5
                transition
              "
            >
              <BookOpen size={18} />
              Docs
            </a>
          )}

          {selectedProject.paperPdf && (
            <a
              href={selectedProject.paperPdf}
              target="_blank"
              rel="noopener noreferrer"
              className="
                inline-flex items-center gap-2
                px-5 py-2.5
                border rounded-lg
                text-sm font-medium
                text-gray-700
                hover:text-black
                hover:border-gray-400
                hover:-translate-y-0.5
                transition
              "
            >
              <FileText size={18} />
              Paper (PDF)
            </a>
          )}
        </div>
      )}
    </motion.div>
  );

  /* ---------------- LAYOUT ---------------- */
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="sticky top-0 z-50 border-b bg-white/90 backdrop-blur">
        <nav className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap justify-center gap-x-4 gap-y-2 sm:gap-x-8 md:gap-x-12">
          {[
            { id: "home", label: "Home" },
            { id: "projects", label: "Projects" },
            {
              id: "professional-experience",
              label: "Professional Experience",
            },
            { id: "publications", label: "Publications" },
          ].map((page) => (
            <button
              key={page.id}
              onClick={() => {
                setCurrentPage(page.id);
                setSelectedProject(null);
              }}
              className={`text-sm sm:text-lg font-medium ${
                currentPage === page.id ||
                (page.id === "projects" &&
                  currentPage === "project-detail")
                  ? "text-blue-600"
                  : "text-gray-700"
              }`}
            >
              {page.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1 px-4 py-10">
        <AnimatePresence mode="wait">
          {currentPage === "home" && renderHome()}
          {currentPage === "projects" && !selectedProject && renderProjects()}
          {currentPage === "project-detail" && selectedProject && renderProjectDetail()}
          {currentPage === "professional-experience" &&
            renderProfessionalExperience()}
          {currentPage === "publications" && renderPublications()}
        </AnimatePresence>
      </main>

      <footer className="border-t text-center text-xs text-gray-600 py-4">
        © {new Date().getFullYear()} Takuya Boehringer
      </footer>
    </div>
  );
};

export default Portfolio;