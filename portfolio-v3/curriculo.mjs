/* Texto do currículo, em português e inglês. A página (build.mjs) e o PDF com o desenho do site (pdf.mjs) saem daqui.
   O PDF padrão, de fundo branco e uma página, sai de padrao/pt.html e padrao/en.html: ao mudar um texto, mude nos dois.
   Os links dos projetos vêm de src/data/projects.ts, pelo slug. */
import { createHash } from 'node:crypto';

/** Em letras grandes, logo abaixo do resumo. */
export const mainSkills = ['Python', 'React', 'TypeScript', 'Java', 'PostgreSQL'];
/** Peso de cada projeto na página e no PDF. Os que não estão aqui têm o tamanho normal. */
export const weight = { 'vini-vinhos': 'maior', 'ponto-eletronico': 'maior', 'cifra-de-cesar': 'menor', 'banco-malvezzi': 'menor' };

export const resume = {
  pt: {
    path: 'curriculo/index.html',
    file: 'Thiago-Brito-Curriculo.pdf',
    title: 'Currículo', poster: ['CURRÍ', 'CULO'],
    standard: 'CV-Thiago-Brito.pdf',
    download: 'Baixar PDF com este design', downloadStandard: 'Baixar PDF padrão', footer: 'Baixe em PDF, no modelo que preferir',
    models: { design: ['COM DESIGN', 'O visual do site, em duas folhas'], standard: ['PADRÃO', 'Fundo branco, em uma página'] },
    role: 'Desenvolvedor Fullstack',
    summary:
      'Estagiário de Desenvolvimento de Software na CDS Solutions e estudante de Análise e Desenvolvimento de Sistemas na UCB, com atuação fullstack em sistemas web. No dia a dia, integro APIs bancárias, desenvolvo melhorias de front-end em React e TypeScript e realizo testes de segurança para identificar e corrigir vulnerabilidades, com Python, Docker, PostgreSQL, Linux e IA (Claude Code). Em projetos pessoais, desenvolvo sistemas com Java, Spring Boot e PostgreSQL e sites com React, Next.js e 3D (Three.js), incluindo um site no ar para um cliente real.',
    experience: ['Experiência', 'EXPERIÊNCIA'],
    jobs: [
      {
        company: 'CDS Solutions', role: 'Estagiário de Desenvolvimento de Software', dates: 'Out/2026 – Atual',
        stack: 'Python, React, TypeScript, Docker, PostgreSQL, Linux, Claude Code (IA)',
        items: [
          'Integração de APIs bancárias aos sistemas da empresa.',
          'Melhorias no front-end dos sistemas ERP e CRM, com React e TypeScript.',
          'Participação em projeto de visão computacional que estima a pose do corpo com IA, em Python.',
          'Testes de segurança para identificar, apontar e corrigir vulnerabilidades.',
          'Uso de IA (Claude Code) na implementação, depuração e revisão de código.',
          'Criação e manutenção de bancos PostgreSQL, integrações com terceiros e automações com workflows e webhooks.',
          'Testes funcionais e de integração, correção de bugs, refatoração e documentação técnica; revisões de código e reuniões técnicas.',
        ],
      },
      {
        company: 'FI Group by EPSA', role: 'Estagiário de Pesquisa e Desenvolvimento', dates: 'Set/2026 – Out/2026',
        items: [
          'Avaliação técnica de projetos de TI e análise de documentação quanto à conformidade com a Lei do Bem e a Lei de TICs.',
          'Elaboração de relatórios técnicos, controle de informações de clientes e atendimento a dúvidas técnicas.',
        ],
      },
      {
        company: 'INSS, Superintendência', role: 'Assistente Administrativo', dates: 'Abr/2024 – Set/2026',
        items: [
          'Gestão de processos no sistema SEI e inclusão de dados em plataformas governamentais (OFCWEB, SIGME, SCDP).',
          'Elaboração de planilhas com gráficos e fórmulas, documentos e apresentações institucionais.',
        ],
      },
    ],
    skillsTitle: ['Habilidades', 'HABILI', 'DADES'],
    skills: [
      ['Linguagens', 'Java, Python, TypeScript, JavaScript, C, SQL, HTML, CSS'],
      ['Frameworks e bibliotecas', 'Spring Boot, React, Next.js, Angular, Three.js/React Three Fiber, GSAP, JPA/Hibernate, Lombok, Swing'],
      ['Banco de dados', 'PostgreSQL, MySQL, MongoDB, H2'],
      ['Integrações e segurança', 'APIs REST, APIs bancárias, webhooks, testes de segurança e correção de vulnerabilidades, LGPD'],
      ['DevOps e ferramentas', 'CI/CD (GitHub Actions), Docker, Claude Code, Git/GitHub, Postman, Maven, Blender, VS Code, IntelliJ IDEA'],
      ['Testes', 'JUnit 5, Vitest, Playwright'],
      ['Sistemas', 'Linux, Windows'],
      ['Metodologias', 'Scrum, Kanban'],
    ],
    projectsTitle: 'Projetos',
    projects: [
      ['vini-vinhos', 'Vini Vinhos (cliente real)', 'HTML, CSS, JavaScript, Google Apps Script, Google Sheets, Cloudflare Pages', 'Site no ar de uma loja de vinhos de Brasília: catálogo com busca e filtros alimentado por planilha do Google, lista de pedido enviada pelo WhatsApp, animações em CSS e JavaScript e painel próprio para os donos atualizarem preço, estoque e fotos.'],
      ['ponto-eletronico', 'Ponto Eletrônico', 'Java 21, Spring Boot 3, PostgreSQL, Flyway, React, TypeScript, Docker', 'Ponto eletrônico multiempresa com login facial (ou PIN, CPF ou RG), registro de jornada, painel do RH, banco de horas, escalas e horas por projeto. Segue a Portaria MTP 671 (AFD, AEJ e comprovante assinados) e a LGPD, com reconhecimento facial no navegador e deploy com Docker Compose e Caddy.'],
      ['doces-da-manu', 'Doces da Manu', 'TypeScript, Next.js, React Three Fiber, Blender, Vitest, Playwright, GitHub Actions', 'Site de uma confeitaria de Brasília em versão 2D e em experiência 3D com câmera guiada pela rolagem. Testes unitários e de ponta a ponta, com deploy contínuo no GitHub Pages só quando os testes passam.'],
      ['perfumaria-3d', 'Perfumaria 3D', 'React, Vite, Three.js, React Three Fiber, GSAP', 'Site de perfumaria com cena 3D interativa e animações com GSAP.'],
      ['sistema-de-pagamentos', 'Sistema de Pagamentos', 'Java 21, Spring Boot, API REST, TypeScript, Angular, Design Patterns', 'Pagamentos via PIX, cartão, boleto e PayPal com Strategy, Factory, Chain of Responsibility e Adapter. API REST em Spring Boot consumida por interface web em Angular e TypeScript.'],
      ['cadastro-de-usuario', 'Cadastro de Usuário', 'Java 21, Spring Boot, JPA/Hibernate, H2, Swagger, JUnit 5, Docker', 'CRUD em camadas (controller, service, repository), tratamento centralizado de erros, documentação Swagger e testes de integração, com deploy em Docker no Render.'],
      ['cifra-de-cesar', 'Cifra de César', 'Java, Swing', 'Projeto acadêmico: cifra, decifra e descobre a chave pela frequência das letras.'],
      ['banco-malvezzi', 'Banco Malvezzi', 'C', 'Projeto acadêmico: simulador bancário de terminal em C, feito em equipe na UCB.'],
    ],
    educationTitle: 'Formação',
    education: [
      ['Análise e Desenvolvimento de Sistemas', 'Universidade Católica de Brasília (UCB), EAD. 4º semestre, cursando.'],
      ['Inglês básico', 'Leitura e escrita.'],
    ],
    mainSkillsTitle: 'Principais tecnologias',
    coursesTitle: ['horas de', 'cursos concluídos'],
    courses: [
      ['Java COMPLETO: Do Zero ao Profissional + Projetos', 'Udemy', '77 h'],
      ['Microsoft Excel, básico ao avançado', 'Fundação Bradesco', '65 h'],
      ['Itaú: Java com Inteligência Artificial', 'DIO', '45 h'],
      ['Entendendo TypeScript', 'Udemy', '11 h'],
      ['Java Foundations (95% de acertos)', 'Oracle', '10 h'],
      ['Fundamentos de TI: Hardware e Software', 'Fundação Bradesco', '7 h'],
      ['Angular v18', 'Kipper Dev', '1 h'],
    ],
  },
  en: {
    path: 'resume/index.html',
    file: 'Thiago-Brito-Resume.pdf',
    title: 'Résumé', poster: ['RÉSU', 'MÉ'],
    standard: 'CV-Thiago-Brito-EN.pdf',
    download: 'Download PDF with this design', downloadStandard: 'Download standard PDF', footer: 'Download the PDF in the format you prefer',
    models: { design: ['DESIGNED', 'The look of this site, on two sheets'], standard: ['STANDARD', 'White background, on one page'] },
    role: 'Full-Stack Developer',
    summary:
      'Software Development Intern at CDS Solutions and Systems Analysis and Development student at UCB, working full stack on web systems. Day to day, I integrate banking APIs, build front-end improvements in React and TypeScript and run security tests to find and fix vulnerabilities, with Python, Docker, PostgreSQL, Linux and AI (Claude Code). In personal projects, I build systems with Java, Spring Boot and PostgreSQL and websites with React, Next.js and 3D (Three.js), including a live site for a real client.',
    experience: ['Experience', 'EXPERIENCE'],
    jobs: [
      {
        company: 'CDS Solutions', role: 'Software Development Intern', dates: 'Oct 2026 – Present',
        stack: 'Python, React, TypeScript, Docker, PostgreSQL, Linux, Claude Code (AI)',
        items: [
          'Integration of banking APIs into the company’s systems.',
          'Front-end improvements to the ERP and CRM systems, with React and TypeScript.',
          'Work on a computer vision project that estimates body pose with AI, in Python.',
          'Security testing to find, report and fix vulnerabilities.',
          'Use of AI (Claude Code) for implementation, debugging and code review.',
          'Creating and maintaining PostgreSQL databases, third-party integrations and automations with workflows and webhooks.',
          'Functional and integration testing, bug fixing, refactoring and technical documentation; code reviews and technical meetings.',
        ],
      },
      {
        company: 'FI Group by EPSA', role: 'Research and Development Intern', dates: 'Sep 2026 – Oct 2026',
        items: [
          'Technical assessment of IT projects and review of documentation for compliance with Brazil’s innovation incentive laws (Lei do Bem and Lei de TICs).',
          'Technical reports, client information management and answers to technical questions.',
        ],
      },
      {
        company: 'INSS, Regional Office', role: 'Administrative Assistant', dates: 'Apr 2024 – Sep 2026',
        items: [
          'Process management in SEI and data entry in government platforms (OFCWEB, SIGME, SCDP) at Brazil’s Social Security Institute.',
          'Spreadsheets with charts and formulas, documents and institutional presentations.',
        ],
      },
    ],
    skillsTitle: ['Skills', 'SKILLS'],
    skills: [
      ['Languages', 'Java, Python, TypeScript, JavaScript, C, SQL, HTML, CSS'],
      ['Frameworks and libraries', 'Spring Boot, React, Next.js, Angular, Three.js/React Three Fiber, GSAP, JPA/Hibernate, Lombok, Swing'],
      ['Databases', 'PostgreSQL, MySQL, MongoDB, H2'],
      ['Integrations and security', 'REST APIs, banking APIs, webhooks, security testing and vulnerability fixing, LGPD (Brazil’s data protection law)'],
      ['DevOps and tools', 'CI/CD (GitHub Actions), Docker, Claude Code, Git/GitHub, Postman, Maven, Blender, VS Code, IntelliJ IDEA'],
      ['Testing', 'JUnit 5, Vitest, Playwright'],
      ['Systems', 'Linux, Windows'],
      ['Methods', 'Scrum, Kanban'],
    ],
    projectsTitle: 'Projects',
    projects: [
      ['vini-vinhos', 'Vini Vinhos (real client)', 'HTML, CSS, JavaScript, Google Apps Script, Google Sheets, Cloudflare Pages', 'Live site of a wine store in Brasília: a catalog with search and filters fed by a Google spreadsheet, an order list sent through WhatsApp, CSS and JavaScript animations and a panel for the owners to update prices, stock and photos.'],
      ['ponto-eletronico', 'Time Clock System', 'Java 21, Spring Boot 3, PostgreSQL, Flyway, React, TypeScript, Docker', 'Multi-company time tracking with face login (or PIN or ID number), work records, an HR panel, an hour bank, shifts and hours per project. Follows Brazil’s time clock regulation (Portaria MTP 671) and data protection law (LGPD), with face recognition in the browser and deployment with Docker Compose and Caddy.'],
      ['doces-da-manu', 'Doces da Manu', 'TypeScript, Next.js, React Three Fiber, Blender, Vitest, Playwright, GitHub Actions', 'Site of a bakery in Brasília, in a 2D version and a 3D experience with a scroll-guided camera. Unit and end-to-end tests, with continuous deployment to GitHub Pages only when the tests pass.'],
      ['perfumaria-3d', '3D Perfumery', 'React, Vite, Three.js, React Three Fiber, GSAP', 'Perfumery site with an interactive 3D scene and GSAP animations.'],
      ['sistema-de-pagamentos', 'Payment System', 'Java 21, Spring Boot, REST API, TypeScript, Angular, Design Patterns', 'Payments by PIX, card, bank slip and PayPal with Strategy, Factory, Chain of Responsibility and Adapter. A Spring Boot REST API used by an Angular and TypeScript web interface.'],
      ['cadastro-de-usuario', 'User Registration API', 'Java 21, Spring Boot, JPA/Hibernate, H2, Swagger, JUnit 5, Docker', 'Layered CRUD (controller, service, repository), centralized error handling, Swagger documentation and integration tests, deployed with Docker on Render.'],
      ['cifra-de-cesar', 'Caesar Cipher', 'Java, Swing', 'Academic project: encrypts, decrypts and finds the key from letter frequency.'],
      ['banco-malvezzi', 'Malvezzi Bank', 'C', 'Academic project: a terminal bank simulator in C, built with a team at UCB.'],
    ],
    educationTitle: 'Education',
    education: [
      ['Systems Analysis and Development', 'Catholic University of Brasília (UCB), online. 4th semester, in progress.'],
      ['Basic English', 'Reading and writing.'],
    ],
    mainSkillsTitle: 'Main technologies',
    coursesTitle: ['hours of', 'completed courses'],
    courses: [
      ['Java COMPLETO: Do Zero ao Profissional + Projetos', 'Udemy', '77 h'],
      ['Microsoft Excel, basic to advanced', 'Fundação Bradesco', '65 h'],
      ['Itaú: Java with Artificial Intelligence', 'DIO', '45 h'],
      ['Understanding TypeScript', 'Udemy', '11 h'],
      ['Java Foundations (95% score)', 'Oracle', '10 h'],
      ['IT fundamentals: Hardware and Software', 'Fundação Bradesco', '7 h'],
      ['Angular v18', 'Kipper Dev', '1 h'],
    ],
  },
};

/** Impressão digital do que vai para o PDF: se mudar, o PDF guardado em pdf/ está velho. */
const seal = (text) => createHash('sha1').update(text).digest('hex');
export const fingerprint = (html, css) => seal(html.slice(html.indexOf('<main'), html.indexOf('</main>')) + css);
export const standardFingerprint = seal;
