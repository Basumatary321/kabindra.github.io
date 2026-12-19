  
document.addEventListener("DOMContentLoaded", () => {
  const sidebar = document.querySelector(".sidebar");
  const lists = [...document.querySelectorAll(".project-list")];
  const iframe = document.getElementById("viewer");
  const main = document.querySelector("main");
  const pageTitle = document.getElementById("pageTitle");
  const openTab = document.getElementById("openTab");
  const menuToggle = document.getElementById("menuToggle");
  const overlay = document.getElementById("overlay");
  const searchInput = document.querySelector(".project-search");

  if (!main || !iframe) return;

  // Collect ALL sidebar projects
  const allProjects = [];

  lists.forEach(list => {
    let heading = list.previousElementSibling;

    while (heading && heading.tagName !== "H3") {
      heading = heading.previousElementSibling;
    }

    const category = heading
      ? heading.textContent.trim()
      : "Projects";

    list.querySelectorAll("a[href]").forEach(link => {
      const href = link.getAttribute("href");

      if (!href || href.startsWith("#")) return;

      allProjects.push({
        title: link.textContent.trim().replace(/\s+/g, " "),
        url: link.href,
        category,
        sourceLink: link,

        // Only true if marked as a student task
        isTask: link.dataset.task === "true"
      });
    });
  });

  // Only selected tasks appear in the gallery
  const projects = allProjects.filter(project => project.isTask);

  const gallery = document.createElement("section");
  gallery.className = "project-gallery";

  gallery.innerHTML = `
    <div class="gallery-heading">
      <div>
        <p class="gallery-eyebrow">LEARN • BUILD • PRACTICE</p>
        <h1>HTML, CSS & JavaScript Projects</h1>
        <p class="gallery-subtitle">
          Explore projects, preview them live and practise.
        </p>
      </div>
      <div class="project-count" id="projectCount"></div>
    </div>

    <div class="gallery-tools">
      <label class="gallery-search-wrap">
        <span>⌕</span>
        <input id="gallerySearch" type="search"
          placeholder="Search student tasks...">
      </label>
      <span class="gallery-hint">
        Select a project to view it full screen
      </span>
    </div>

    <div class="project-grid" id="projectGrid"></div>

    <p class="no-projects" id="noProjects" hidden>
      No student tasks found. Try another search.
    </p>
  `;

  const fullViewer = document.createElement("section");
  fullViewer.className = "full-viewer";
  fullViewer.hidden = true;

  fullViewer.innerHTML = `
    <div class="viewer-toolbar">
      <button type="button" class="back-button" id="backToGallery">
        Back to projects
      </button>

      <strong id="viewerTitle">Project</strong>

      <a id="viewerNewTab" href="#" target="_blank" rel="noopener">
        Open in New Tab
      </a>
    </div>

    <iframe id="projectFrame" title="Project preview"></iframe>
  `;

  main.replaceChildren(gallery, fullViewer);

  const grid = gallery.querySelector("#projectGrid");
  const gallerySearch = gallery.querySelector("#gallerySearch");
  const count = gallery.querySelector("#projectCount");
  const noProjects = gallery.querySelector("#noProjects");

  const projectFrame = fullViewer.querySelector("#projectFrame");
  const viewerTitle = fullViewer.querySelector("#viewerTitle");
  const viewerNewTab = fullViewer.querySelector("#viewerNewTab");

  let currentProject = null;

  // Create gallery cards
  function makeCard(project, index) {
    const card = document.createElement("article");
    card.className = "project-card";

    card.dataset.search =
      `${project.title} ${project.category}`.toLowerCase();

    const preview = document.createElement("div");
    preview.className = "project-preview";

    const previewFrame = document.createElement("iframe");
    previewFrame.src = project.url;
    previewFrame.title = project.title;
    previewFrame.loading = "lazy";
    previewFrame.tabIndex = -1;
    previewFrame.setAttribute("aria-hidden", "true");

    preview.appendChild(previewFrame);

    const number = document.createElement("span");
    number.className = "preview-number";
    number.textContent = String(index + 1).padStart(2, "0");

    preview.appendChild(number);

    const info = document.createElement("div");
    info.className = "project-card-info";

    const category = document.createElement("span");
    category.className = "project-category";
    category.textContent = project.category;

    const title = document.createElement("h2");
    title.textContent = project.title;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "open-project";
    button.textContent = "Open Full Screen";

    button.addEventListener("click", () => openProject(project));
    preview.addEventListener("click", () => openProject(project));

    info.append(category, title, button);
    card.append(preview, info);

    return card;
  }

  const cards = projects.map(makeCard);
  cards.forEach(card => grid.appendChild(card));

  count.textContent = `${projects.length} student tasks`;

  // Open any project, including non-task sidebar projects
  function openProject(project) {
    currentProject = project;

    gallery.hidden = true;
    fullViewer.hidden = false;

    projectFrame.src = project.url;
    viewerTitle.textContent = project.title;
    viewerNewTab.href = project.url;

    pageTitle.textContent = project.title;

    document.body.classList.add("project-is-open");

    document.querySelectorAll(".project-list a").forEach(link => {
      link.classList.toggle("active", link === project.sourceLink);
    });

    closeSidebar();
  }

  function backToGallery() {
    fullViewer.hidden = true;
    gallery.hidden = false;

    projectFrame.src = "about:blank";

    document.body.classList.remove("project-is-open");

    pageTitle.textContent = "Select a project";
    currentProject = null;

    document.querySelectorAll(".project-list a").forEach(link => {
      link.classList.remove("active");
    });
  }

  fullViewer.querySelector("#backToGallery")
    .addEventListener("click", backToGallery);

  // Top navigation: Open in New Tab
  openTab.addEventListener("click", () => {
    if (currentProject) {
      window.open(currentProject.url, "_blank", "noopener");
    } else {
      alert("Please select a project first!");
    }
  });

  // Sidebar: all projects remain accessible
  document.querySelectorAll(".project-list a").forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();

      const project = allProjects.find(
        item => item.sourceLink === link
      );

      if (project) openProject(project);
    });
  });

  // Search gallery tasks and sidebar projects
  function filterProjects(value) {
    const term = value.trim().toLowerCase();

    let visible = 0;

    cards.forEach(card => {
      const show = card.dataset.search.includes(term);

      card.hidden = !show;

      if (show) visible++;
    });

    count.textContent = `${visible} of ${projects.length} student tasks`;
    noProjects.hidden = visible !== 0;

    // Sidebar search still searches ALL projects
    lists.forEach(list => {
      let heading = list.previousElementSibling;

      while (heading && heading.tagName !== "H3") {
        heading = heading.previousElementSibling;
      }

      let shown = 0;

      list.querySelectorAll("li").forEach(li => {
        const match = li.textContent.toLowerCase().includes(term);

        li.classList.toggle("hidden", !match);

        if (match) shown++;
      });

      if (heading) {
        heading.classList.toggle("hidden", shown === 0);
      }
    });
  }

  gallerySearch.addEventListener("input", () => {
    if (searchInput) {
      searchInput.value = gallerySearch.value;
    }

    filterProjects(gallerySearch.value);
  });

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      gallerySearch.value = searchInput.value;
      filterProjects(searchInput.value);
    });
  }

  // Mobile sidebar
  function closeSidebar() {
    if (!sidebar || !menuToggle || !overlay) return;

    sidebar.classList.remove("open");
    overlay.classList.remove("show");

    menuToggle.setAttribute("aria-expanded", "false");
    overlay.setAttribute("aria-hidden", "true");
  }

  if (sidebar && menuToggle && overlay) {
    menuToggle.addEventListener("click", () => {
      const isOpen = sidebar.classList.toggle("open");

      overlay.classList.toggle("show", isOpen);

      menuToggle.setAttribute("aria-expanded", String(isOpen));
      overlay.setAttribute("aria-hidden", String(!isOpen));
    });

    overlay.addEventListener("click", closeSidebar);

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) closeSidebar();
    });
  }

  // Escape key returns to gallery
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !fullViewer.hidden) {
      backToGallery();
    }
  });
});
