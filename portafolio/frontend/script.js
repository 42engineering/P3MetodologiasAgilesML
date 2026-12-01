const projectsList = document.getElementById("projectsList");

function setTextIfExists(id, value) {
    const element = document.getElementById(id);
    if (element && value != null) {
        element.textContent = value;
    }
}

function sortProjects(projects) {
    return [...projects].sort((a, b) => {
        const aOrder = Number(a.displayOrder);
        const bOrder = Number(b.displayOrder);
        const normalizedA = Number.isFinite(aOrder) && a.displayOrder != null ? aOrder : Infinity;
        const normalizedB = Number.isFinite(bOrder) && b.displayOrder != null ? bOrder : Infinity;
        return normalizedA - normalizedB;
    });
}

function createProjectImage(project) {
    const imagePath = project.prediction?.imagePath;
    if (!imagePath) return null;

    const wrapper = document.createElement("div");
    wrapper.className = "project-image";

    const image = document.createElement("img");
    image.src = imagePath;
    image.alt = project.prediction?.imageAlt || `${project.shortTitle || "Project"} preview`;
    image.loading = "lazy";
    image.decoding = "async";

    wrapper.appendChild(image);
    return wrapper;
}

function renderGeneralText(general) {
    
    setTextIfExists("logoText", general.logoTex || "MyPortafolio");
    setTextIfExists("footerText", general.footerText || "© 2026 Portfolio");
    setTextIfExists("textoBoldHero", general.textoBoldHero);
    setTextIfExists("textoEpitetoHero", general.textoEpitetoHero);
    setTextIfExists("titleProfile", general.titleProfile);
    setTextIfExists("parrafo1Profile", general.parrafo1Profile);
    setTextIfExists("parrafo2Profile", general.parrafo2Profile);
    setTextIfExists("parrafo3Profile", general.parrafo3Profile);
    setTextIfExists("ContactHeroText", general.ContactHeroText);
    setTextIfExists("ContactEpitetoText", general.ContactEpitetoText);

    const contactEnabled = general.contact?.enabled !== false;
    const contactSection = document.getElementById("contact");
    const contactNavLink = document.querySelector('nav a[href="#contact"]');

    if (contactSection) {
        contactSection.style.display = contactEnabled ? "" : "none";
    }

    if (contactNavLink) {
        contactNavLink.style.display = contactEnabled ? "" : "none";
    }
}

async function loadPortfolio() {
    try {
        const [generalResponse, projectsResponse] = await Promise.all([
            fetch("/general.json"),
            fetch("/projects.json")
        ]);

        if (!generalResponse.ok || !projectsResponse.ok) {
            throw new Error(
                `HTTP error: general=${generalResponse.status}, projects=${projectsResponse.status}`
            );
        }

        const general = await generalResponse.json();
        const projects = await projectsResponse.json();

        renderGeneralText(general);

        projectsList.innerHTML = "";

        sortProjects(projects).forEach((project) => {
            const item = document.createElement("article");
            item.className = "project-item";

            const technologies = Array.isArray(project.technologies)
                ? project.technologies
                : String(project.technologies || "")
                    .split(",")
                    .map((technology) => technology.trim())
                    .filter(Boolean);

            const stackHTML = technologies
                .map((technology) => `<span>${escapeHTML(technology)}</span>`)
                .join("");

            item.innerHTML = `
                <div class="project-meta">
                    <div class="project-short-title">
                        ${escapeHTML(project.shortTitle)}
                    </div>

                    <div class="project-category">
                        ${escapeHTML(project.category)}
                    </div>
                </div>

                <div class="project-content">
                    <h3 class="project-main-title">
                        ${escapeHTML(project.mainTitle)}
                    </h3>

                    <p class="project-description">
                        ${escapeHTML(project.description)}
                    </p>

                    <div class="stack">
                        ${stackHTML}
                    </div>

                    <div class="project-actions">
                        <a
                            class="github-repo"
                            href="/template/index.html?projectId=${encodeURIComponent(project.projectId)}"
                        >
                            View Project
                        </a>
                    </div>
                </div>
            `;

            const projectMeta = item.querySelector(".project-meta");
            const projectImage = createProjectImage(project);
            if (projectMeta && projectImage) projectMeta.appendChild(projectImage);

            projectsList.appendChild(item);
        });
    } catch (error) {
        console.error("Could not load portfolio data:", error);

        projectsList.innerHTML = `
            <div class="projects-status">
                Projects could not be loaded. Run the site from a local web server
                (for example VS Code Live Server) so that fetch() can read general.json and projects.json.
            </div>
        `;
    }
}

function escapeHTML(value = "") {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

loadPortfolio();
