import { PortfolioData } from '../types/portfolio';

export const SEED_PORTFOLIO_DATA: PortfolioData = {
  lastUpdated: '2026-12-18T15:00:00.000Z',
  siteContent: {
    // Identity & Navbar
    name: 'Varun Santosh Purohit',
    initials: 'VSP',
    roleSubtitle: 'AI & Data Science Engineer',
    showAvailability: true,
    availabilityText: 'OPEN TO OPPORTUNITIES',
    navCtaLabel: "Let's Connect",

    // Hero
    heroHeadlineStart: 'Engineering',
    heroHeadlineHighlight: 'Intelligent Systems',
    heroHeadlineEnd: 'from Raw Data to Real Impact.',
    heroSubtext:
      'AI & Data Science Engineer focused on guarded RAG pipelines, intelligent document processing, vector retrieval, and real-time computer vision.',
    heroPrimaryCta: 'Explore My Work',
    heroSecondaryCta: "Let's Connect",
    heroResumeLabel: 'Download Resume',
    resumeUrl: '',
    resumeFileName: '',
    heroIdentityTags: [
      'RAG & LLM Pipelines',
      'Document AI',
      'Computer Vision',
      'FastAPI Backends',
    ],
    portraitUrl: '',
    portraitCaptionTitle: 'Varun Santosh Purohit',
    portraitCaptionSubtitle: 'AI & Data Science Engineer · Pune, India',

    // About
    aboutLabel: '01 / BEHIND THE INTELLIGENCE',
    aboutHeading: 'Turning messy real-world data into reliable AI architectures.',
    aboutParagraphs: [
      'I am pursuing a B.Tech in Artificial Intelligence & Data Science at Vishwakarma University, Pune, and have hands-on experience as an AI Engineer Intern at Krios Info Solutions Pvt. Ltd.',
      'My work sits at the intersection of applied machine learning and backend systems engineering—building pipelines that parse complex unstructured spreadsheets, multi-hundred-page PDFs, invoices, and live video streams with practical guardrails and structured outputs.',
      'Whether designing zero-API-cost local RAG workflows, hierarchical Bill of Quantities parsers, or vision-based tracking pipelines, I care about clarity, reproducibility, and architectures that hold up beyond notebooks.',
    ],
    aboutLocation: 'Pune, India',
    aboutEducation: 'B.Tech in AI & Data Science — Vishwakarma University, Pune',
    aboutFocus: 'RAG Systems, Document AI, LLM Engineering & Computer Vision',
    aboutPillars: [
      {
        id: 'pillar-1',
        title: 'Analytical Thinking',
        description:
          'Decomposing ambiguous data and business workflows into clean schemas, retrieval boundaries, and verifiable evaluation criteria.',
        icon: 'brain',
      },
      {
        id: 'pillar-2',
        title: 'Building Intelligent Solutions',
        description:
          'Shipping end-to-end AI pipelines combining OCR, table transformers, vector databases, LLMs, and guarded FastAPI services.',
        icon: 'cpu',
      },
      {
        id: 'pillar-3',
        title: 'Continuous Learning',
        description:
          'Actively publishing research, exploring emerging open-source ecosystems like GSoC 2026, and stress-testing ideas at national hackathons.',
        icon: 'sparkles',
      },
    ],

    // Section Headings
    skillsLabel: '02 / TECH STACK',
    skillsHeading: 'Tools & systems I engineer with.',
    skillsSubtext:
      'A focused stack spanning programming foundations, LLM & vision frameworks, vector stores, document AI parsers, and production backends.',

    projectsLabel: '03 / SELECTED WORK',
    projectsHeading: 'Featured AI & Data Engineering Projects.',
    projectsSubtext:
      'Practical pipelines built around real unstructured inputs—complex Excel BOQs, relational databases, 440-page regulatory PDFs, invoices, and live camera streams.',

    approachLabel: '04 / MY APPROACH',
    approachHeading: 'From raw problem to dependable system.',
    approachSubtext:
      'A disciplined five-stage engineering pipeline designed to minimize hallucinations, preserve data structure, and iterate on real feedback.',

    journeyLabel: '05 / MY JOURNEY',
    journeyHeading: 'Education & Experience.',
    journeySubtext:
      'Academic foundation and applied AI engineering experience shaping my work in AI & Data Science.',

    achievementsLabel: '06 / RECOGNITION & CONTRIBUTIONS',
    achievementsHeading: 'Publications, Awards, Certifications, Hackathons & Open Source.',
    achievementsSubtext:
      'Research publications, competitive hackathon milestones, verified certifications, honors, and open-source contributions.',

    contactLabel: "07 / LET'S BUILD SOMETHING INTELLIGENT",
    contactHeading: 'Have an AI engineering challenge or opportunity?',
    contactSubtext:
      'Open to internships, full-time AI/ML & Data Science roles, research collaborations, and applied engineering projects.',

    // Contact & Socials
    email: 'varun.purohit@example.com',
    location: 'Pune, India',
    githubUrl: 'https://github.com',
    linkedinUrl: 'https://linkedin.com',

    // Footer
    footerTagline: 'Designing practical, guarded, and data-grounded AI systems.',
    adminPin: 'admin123',
  },

  projects: [
    {
      id: 'proj-advitierp',
      title: 'Construction ERP Dynamic BOQ Parser',
      slug: 'advitierp-dynamic-boq-parser',
      category: 'Document AI & Vector Search',
      shortDescription:
        'Hierarchical JSON extraction from unstructured civil and plumbing Excel BOQs into ChromaDB embeddings for automated product matching.',
      problemSummary:
        'Vendor and tender Excel Bills of Quantities arrive with inconsistent headers, merged cells, nested sub-items, and non-standardized terminology.',
      techStack: ['Python', 'OpenPyXL', 'ChromaDB', 'Pydantic', 'FastAPI'],
      imageUrl: '/images/project-boq.svg',
      githubUrl: '',
      liveDemoUrl: '',
      featured: true,
      order: 0,
      caseStudy: {
        problemStatement:
          'In construction ERP workflows (advitierp), civil and plumbing Bills of Quantities (BOQs) are supplied in wildly inconsistent Excel templates featuring merged section headers, multi-level nested descriptions, missing units, and varying nomenclature for identical materials.',
        objective:
          'Build an automated parsing and semantic matching pipeline that converts unstructured BOQ spreadsheets into validated hierarchical JSON records and matches line items accurately against an internal product catalog using vector embeddings.',
        dataSource:
          'Real-world unstructured civil and plumbing Excel BOQ workbooks paired with structured ERP product master records.',
        methodology:
          'Designed an OpenPyXL ingestion stage that resolves merged cells and detects parent-child section hierarchies dynamically. Parsed line items are normalized into strict Pydantic schemas representing divisions, sub-sections, quantities, units, and technical specs, then embedded and indexed inside ChromaDB to retrieve semantically aligned product candidates.',
        challenges:
          'Handling irregular header rows, mixed unit notations, nested multi-line item descriptions without explicit IDs, and distinguishing closely related plumbing/civil fittings whose specs differ only by diameter or material grade.',
        results:
          'Replaced manual spreadsheet re-entry with a structured hierarchical JSON representation ready for ERP ingestion and semantic catalog lookup, improving consistency across downstream estimation workflows.',
        keyLearnings:
          'Deterministic spreadsheet structure recovery paired with strict schema validation dramatically improves downstream embedding quality compared to feeding raw flattened cell text into a vector store.',
        futureImprovements:
          'Add confidence-tiered human-in-the-loop review UI for borderline matches, unit-conversion normalization, and hybrid BM25 + dense vector reranking for exact SKU/grade tokens.',
      },
    },
    {
      id: 'proj-sqlchain',
      title: 'SQLChain — Guarded SQL RAG Pipeline',
      slug: 'sqlchain-guarded-sql-rag',
      category: 'LLM Engineering & RAG',
      shortDescription:
        'Natural language to SQL system using MySQL, SQLAlchemy, LangChain, Groq, Pydantic dynamic schema selection, and multi-stage guardrails.',
      problemSummary:
        'Unconstrained LLM-generated SQL risks hallucinations, schema bloat, read/write safety violations, and leaking unvalidated responses.',
      techStack: ['LangChain', 'Groq API', 'MySQL', 'SQLAlchemy', 'Pydantic'],
      imageUrl: '/images/project-sqlchain.svg',
      githubUrl: '',
      liveDemoUrl: '',
      featured: false,
      order: 1,
      caseStudy: {
        problemStatement:
          'Querying relational databases with natural language introduces reliability and security risks: models may hallucinate table or column names, generate destructive statements, over-fetch sensitive fields, or return misleading summaries.',
        objective:
          'Engineer a guarded Text-to-SQL RAG pipeline that selects only relevant schema context per question and validates inputs, generated SQL, and final outputs at multiple stages.',
        dataSource:
          'Relational MySQL databases inspected dynamically via SQLAlchemy metadata reflection.',
        methodology:
          'Implemented a multi-stage LangChain pipeline accelerated by Groq inference. First, an input guardrail screens user intent. Next, Pydantic-driven dynamic schema selection narrows the prompt to only relevant tables and columns. Generated SQL passes through a strict SQL validation/read-only guardrail before execution via SQLAlchemy, followed by an output guardrail that grounds the final natural-language answer strictly in returned rows.',
        challenges:
          'Keeping prompt context compact while preserving foreign-key join paths, preventing SQL injection or unsafe DDL/DML patterns, and ensuring graceful error recovery when ambiguous natural language questions arise.',
        results:
          'Delivered an end-to-end conversational database interface with explicit defense-in-depth checkpoints across input interpretation, query execution, and response generation.',
        keyLearnings:
          'Schema pruning with typed Pydantic models lowers token overhead and sharply reduces incorrect join hallucinations compared to dumping full DDL into every prompt.',
        futureImprovements:
          'Integrate query-plan EXPLAIN cost checks, semantic caching for frequent analytical questions, and read-replica execution timeouts with automated evaluation suites.',
      },
    },
    {
      id: 'proj-taxsathi',
      title: 'TaxSathi_AI',
      slug: 'taxsathi-ai-local-rag',
      category: 'RAG & Regulatory Document AI',
      shortDescription:
        'Local, zero-API-cost RAG pipeline parsing borderless tables from a 440-page Indian tax rules PDF using Docling, Camelot, and Pinecone.',
      problemSummary:
        'Dense regulatory PDFs packed with borderless tables lose structural meaning under naive text chunking, while paid LLM/embedding APIs add ongoing cost.',
      techStack: ['Docling', 'Camelot', 'Pinecone', 'Python', 'RAG'],
      imageUrl: '/images/project-taxsathi.svg',
      githubUrl: '',
      liveDemoUrl: '',
      featured: false,
      order: 2,
      caseStudy: {
        problemStatement:
          'Indian tax rules span hundreds of pages containing intricate borderless tables, slab schedules, and nested clauses. Standard PDF text extractors flatten rows into unreadable strings, breaking citation accuracy during retrieval.',
        objective:
          'Build a local, zero-API-cost retrieval-augmented generation pipeline capable of extracting clean structured tables from a 440-page tax rules PDF and indexing them for accurate semantic search.',
        dataSource:
          '440-page Indian tax rules PDF containing dense narrative rules and complex borderless tabular schedules.',
        methodology:
          'Combined Docling for layout-aware document parsing with Camelot stream-based extraction tailored for borderless tables. Extracted narrative clauses and markdown/structured tables are chunked with section metadata intact and indexed into Pinecone using local embedding workflows to eliminate per-token API charges.',
        challenges:
          'Reconstructing multi-page tables without visible grid lines, preserving column headers across page breaks, and tuning chunk boundaries so numeric tax rules remain paired with their qualifying conditions.',
        results:
          'Successfully ingested and indexed the full 440-page regulatory document with preserved table semantics and zero ongoing embedding/parsing API expenses.',
        keyLearnings:
          'No single PDF extractor handles every layout quirk; combining layout-aware parsing (Docling) with specialized stream table extraction (Camelot) provides markedly cleaner retrieval context.',
        futureImprovements:
          'Add amendment-year version filtering, citation-linked source highlighting, and automated retrieval recall benchmarks over domain QA pairs.',
      },
    },
    {
      id: 'proj-idp',
      title: 'Intelligent Document Processing (IDP) Pipeline',
      slug: 'intelligent-document-processing-pipeline',
      category: 'Computer Vision & Document AI',
      shortDescription:
        'Automated extraction of Invoice and Purchase Order Covering Sheets using PaddleOCR and Microsoft Table Transformer (TATR).',
      problemSummary:
        'Semi-structured invoices and PO covering sheets vary by vendor layout, mixing scanned stamps, skewed pages, and nested line-item tables.',
      techStack: ['PaddleOCR', 'Table Transformer (TATR)', 'PyTorch', 'OpenCV', 'Python'],
      imageUrl: '/images/project-idp.svg',
      githubUrl: '',
      liveDemoUrl: '',
      featured: false,
      order: 3,
      caseStudy: {
        problemStatement:
          'Accounts and procurement teams process diverse Invoice and Purchase Order Covering Sheets where vendor templates vary significantly, making rule-based regex or fixed-coordinate OCR brittle.',
        objective:
          'Create a layout-resilient IDP pipeline that detects table structures, extracts cell-level text accurately, and reconstructs structured invoice and PO payloads from scanned and digital documents.',
        dataSource:
          'Multi-vendor Invoice and Purchase Order Covering Sheet documents including tabular line items and header metadata blocks.',
        methodology:
          'Built a two-stage vision pipeline: Microsoft Table Transformer (TATR) detects table regions, rows, columns, and spanning cells, while PaddleOCR performs text detection and recognition mapped onto the predicted geometric grid. Post-processing aligns recognized tokens into structured rows and key-value fields.',
        challenges:
          'Handling noisy scans, faint horizontal dividers, overlapping text near cell borders, and matching multi-line descriptions to the correct numeric column without misalignment.',
        results:
          'Established a modular, template-agnostic extraction workflow capable of transforming varied Invoice and PO layouts into structured tabular outputs.',
        keyLearnings:
          'Separating geometric structure recognition (TATR) from optical text recognition (PaddleOCR) makes debugging cell-alignment issues far clearer than monolithic black-box extraction.',
        futureImprovements:
          'Incorporate deskewing/denoising pre-checks, cross-field arithmetic validation (qty × rate = total), and confidence scoring for automated exception routing.',
      },
    },
    {
      id: 'proj-surveillance',
      title: 'AI_Survillance — Pedestrian Tracking & Counting',
      slug: 'ai-surveillance-pedestrian-counting',
      category: 'Real-Time Computer Vision',
      shortDescription:
        'Real-time surveillance and unique pedestrian counting built with OpenCV, BoT-SORT tracking, and FAISS embeddings.',
      problemSummary:
        'Counting unique people in continuous video feeds fails under occlusion, re-entry, and camera viewpoint changes using basic frame-by-frame detection.',
      techStack: ['OpenCV', 'BoT-SORT', 'FAISS', 'PyTorch', 'CUDA'],
      imageUrl: '/images/project-surveillance.svg',
      githubUrl: '',
      liveDemoUrl: '',
      featured: false,
      order: 4,
      caseStudy: {
        problemStatement:
          'Simple object detection double-counts pedestrians across frames and loses identities whenever a person is briefly occluded or temporarily exits and re-enters the camera view.',
        objective:
          'Engineer a real-time video analytics pipeline combining multi-object tracking with vector similarity search to maintain consistent identities and accurate unique pedestrian counts.',
        dataSource:
          'Live and recorded surveillance video streams processed frame-by-frame.',
        methodology:
          'Utilized OpenCV for stream capture and frame preprocessing, paired with BoT-SORT for motion-and-appearance-aware multi-object tracking. Visual embeddings of tracked subjects are indexed and queried in FAISS to identify returning individuals and reduce duplicate unique counts across occlusion or re-entry gaps.',
        challenges:
          'Balancing frame-rate throughput with embedding lookup latency, tuning similarity thresholds to avoid both ID switches and over-merging distinct people in similar clothing.',
        results:
          'Built a cohesive real-time surveillance prototype linking detection, BoT-SORT tracking, and FAISS-backed re-identification for unique pedestrian counting.',
        keyLearnings:
          'Short-term tracking (BoT-SORT) and longer-horizon embedding matching (FAISS) solve complementary failure modes and benefit from conservative similarity thresholds with temporal decay.',
        futureImprovements:
          'Add zone-based dwell analytics, multi-camera embedding sync, TensorRT quantization for edge deployment, and privacy-preserving face/feature anonymization.',
      },
    },
  ],

  skillCategories: [
    {
      id: 'cat-programming',
      name: 'Programming',
      description: 'Core languages for data pipelines, automation, and full-stack interfaces.',
      icon: 'code',
      skills: ['Python', 'SQL', 'JavaScript'],
    },
    {
      id: 'cat-ai',
      name: 'AI / LLMs & Vision',
      description: 'Frameworks for agentic workflows, structured outputs, and real-time vision.',
      icon: 'brain',
      skills: ['PyTorch', 'LangChain', 'LangGraph', 'Pydantic', 'Groq API', 'OpenCV', 'BoT-SORT'],
    },
    {
      id: 'cat-rag',
      name: 'RAG, Vector DBs & Document AI',
      description: 'Semantic indexing, PDF/table layout understanding, and OCR extraction.',
      icon: 'database',
      skills: [
        'ChromaDB',
        'FAISS',
        'Pinecone',
        'Docling',
        'PaddleOCR',
        'Table Transformer (TATR)',
        'Camelot',
        'OpenPyXL',
      ],
    },
    {
      id: 'cat-backend',
      name: 'Backend & Databases',
      description: 'APIs, ORM modeling, and relational data stores powering AI systems.',
      icon: 'server',
      skills: ['FastAPI', 'Uvicorn', 'SQLAlchemy', 'PostgreSQL', 'MySQL', 'Supabase'],
    },
    {
      id: 'cat-tools',
      name: 'Tools & Platforms',
      description: 'Containers, version control, API verification, and GPU acceleration.',
      icon: 'wrench',
      skills: ['Docker', 'Git/GitHub', 'Postman', 'CUDA'],
    },
  ],

  approachStages: [
    {
      id: 'stage-1',
      step: '01',
      title: 'Discover',
      description:
        'Frame the business bottleneck, define input/output contracts, and separate deterministic logic from probabilistic AI steps.',
    },
    {
      id: 'stage-2',
      step: '02',
      title: 'Explore',
      description:
        'Inspect raw data quirks—merged spreadsheets, borderless tables, skewed scans, or noisy video frames—before selecting models.',
    },
    {
      id: 'stage-3',
      step: '03',
      title: 'Engineer',
      description:
        'Architect modular pipelines with typed Pydantic schemas, vector indexes, API layers, and multi-stage safety guardrails.',
    },
    {
      id: 'stage-4',
      step: '04',
      title: 'Evaluate',
      description:
        'Stress-test against edge cases, inspect retrieval quality and table alignment, and verify outputs against real ground truth.',
    },
    {
      id: 'stage-5',
      step: '05',
      title: 'Improve',
      description:
        'Tighten latency, eliminate brittle assumptions, refine prompts and thresholds, and document trade-offs for maintainability.',
    },
  ],

  journeyEntries: [
    {
      id: 'journey-edu',
      date: 'Ongoing',
      dateTime: '2024-08-01',
      endDate: '',
      isOngoing: true,
      title: 'B.Tech in Artificial Intelligence & Data Science',
      organization: 'Vishwakarma University, Pune',
      category: 'Education',
      description:
        'Undergraduate engineering program focused on machine learning, deep learning, computer vision, data engineering, and applied AI systems.',
      tags: ['AI & Data Science', 'Computer Vision', 'NLP & RAG'],
    },
    {
      id: 'journey-intern',
      date: 'Internship',
      dateTime: '2026-01-15',
      endDate: '2026-04-15',
      isOngoing: false,
      title: 'AI Engineer Intern',
      organization: 'Krios Info Solutions Pvt. Ltd.',
      category: 'Experience',
      description:
        'Applied AI engineering internship focused on building intelligent document processing, RAG pipelines, and backend-integrated ML workflows.',
      tags: ['Applied AI', 'Document AI', 'Backend Integration'],
    },
  ],

  achievements: [
    {
      id: 'ach-pub-1',
      category: 'Publication',
      title: 'Structure-Aware RAG for Multi-Hundred-Page Regulatory Documents',
      issuer: 'Research Preprint / Conference Track',
      date: '2026',
      badge: 'Research Paper',
      description:
        'Explores layout-preserving PDF chunking, Table Transformer alignment, and citation-grounded retrieval to reduce hallucinations on dense compliance documents.',
      link: '',
      linkLabel: 'Read Paper',
      tags: ['RAG', 'Document AI', 'Table Transformer'],
    },
    {
      id: 'ach-award-1',
      category: 'Award',
      title: 'Academic Excellence & Applied AI Project Recognition',
      issuer: 'Vishwakarma University, Pune',
      date: '2025',
      badge: 'Merit Honor',
      description:
        'Recognized for engineering practical end-to-end AI prototypes combining structured document parsing, vector search, and guarded backend APIs.',
      link: '',
      linkLabel: 'View Details',
      tags: ['Applied AI', 'Academic Honor'],
    },
    {
      id: 'ach-cert-1',
      category: 'Certification',
      title: 'Deep Learning & Generative AI Specialization',
      issuer: 'Verified Technical Credential',
      date: '2025',
      badge: 'Verified',
      description:
        'Completed hands-on coursework covering neural network architectures, transformer attention, prompt engineering, and production LLM evaluation.',
      link: '',
      linkLabel: 'Verify Credential',
      tags: ['Deep Learning', 'LLMs', 'PyTorch'],
    },
    {
      id: 'ach-hack-1',
      category: 'Hackathon',
      title: 'National AI & FinTech Hackathon Finalist',
      issuer: 'National Hackathon',
      date: '2025',
      badge: 'Finalist',
      description:
        'Built a rapid prototype for automated tax and invoice document intelligence with OCR extraction, schema validation, and conversational Q&A.',
      link: '',
      linkLabel: 'View Project',
      tags: ['Hackathon', 'OCR', 'FastAPI'],
    },
    {
      id: 'ach-oss-1',
      category: 'Open Source',
      title: 'Open-Source AI & Document Tooling Contributions',
      issuer: 'GitHub · GSoC 2026 Preparation',
      date: '2026',
      badge: 'Contributor',
      description:
        'Contributing bug fixes, schema validators, and documentation improvements across Python-based document parsing and LLM orchestration ecosystems.',
      link: 'https://github.com',
      linkLabel: 'View GitHub',
      tags: ['Open Source', 'Python', 'GSoC 2026'],
    },
  ],

  messages: [],
};
