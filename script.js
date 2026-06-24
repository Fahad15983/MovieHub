const API_KEY = "89f66ce7";
const BASE_URL = "https://www.omdbapi.com/";

const YOUTUBE_API_KEY = "AIzaSyAJeNHEFE-rmnxYg4J8TwLwnDQWd0nnQ2I";
const YOUTUBE_SEARCH_URL = "https://www.googleapis.com/youtube/v3/search";

const NO_POSTER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='450' viewBox='0 0 300 450'%3E%3Crect width='300' height='450' fill='%231a1a24'/%3E%3Ctext x='50%25' y='50%25' fill='%23a0a0a0' font-family='sans-serif' font-size='18' text-anchor='middle' dominant-baseline='middle'%3ENo Poster%3C/text%3E%3C/svg%3E";

// Escapes text before inserting into innerHTML, avoids broken markup from titles with special characters
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// Reveals movie cards with a staggered fade-up as they scroll into view
const cardObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        cardObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
);

// DOM Elements
const moviesGrid = document.getElementById("movies-grid");
const sectionTitle = document.getElementById("section-title");
const loader = document.getElementById("loader");
const errorMessage = document.getElementById("error-message");
const searchInput = document.getElementById("search-input");
const searchClear = document.getElementById("search-clear");
const backToTopBtn = document.getElementById("back-to-top");
const navbar = document.querySelector(".navbar");

const navHome = document.getElementById("nav-home");
const navPopular = document.getElementById("nav-popular");
const navTopRated = document.getElementById("nav-top-rated");
const navAbout = document.getElementById("nav-about");
const navLinks = document.querySelectorAll(".nav-link");
const navToggle = document.getElementById("nav-toggle");

const movieModal = document.getElementById("movie-modal");
const closeModalBtn = document.getElementById("close-modal");
const modalPoster = document.getElementById("modal-poster");
const modalTitle = document.getElementById("modal-title");
const modalYear = document.getElementById("modal-year");
const modalRating = document.getElementById("modal-rating");
const modalGenres = document.getElementById("modal-genres");
const modalOverview = document.getElementById("modal-overview");

const playTrailerBtn = document.getElementById("play-trailer-btn");
const trailerStage = document.getElementById("trailer-stage");
const trailerFrame = document.getElementById("trailer-frame");
const trailerStatus = document.getElementById("trailer-status");
const closeTrailerBtn = document.getElementById("close-trailer");

// Holds the title/year of whichever movie is currently open in the modal,
// so the trailer button knows what to search for
let currentMovie = { title: "", year: "" };

// App Start
document.addEventListener("DOMContentLoaded", () => {
  fetchMovies("Avengers", "Popular Movies");
  setupEventListeners();
});

// Fetch Movies
async function fetchMovies(searchTerm, titleText) {
  showLoader();
  hideError();

  sectionTitle.textContent = titleText;
  moviesGrid.innerHTML = "";

  try {
    const response = await fetch(
      `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(searchTerm)}`,
    );

    const data = await response.json();

    if (data.Response === "False") {
      sectionTitle.textContent = "No Results Found";
      moviesGrid.innerHTML = `
        <div class="empty-state">
          <i class="fas fa-film"></i>
          <p>No movies matched "${escapeHtml(searchTerm)}". Try a different title.</p>
        </div>
      `;
      return;
    }

    displayMovies(data.Search);
  } catch (error) {
    console.error(error);
    showError();
  } finally {
    hideLoader();
  }
}

// Display Movies
function displayMovies(movies) {
  moviesGrid.innerHTML = "";

  movies.forEach((movie, index) => {
    const poster =
      movie.Poster && movie.Poster !== "N/A" ? movie.Poster : NO_POSTER;

    const movieCard = document.createElement("div");
    movieCard.classList.add("movie-card");

    movieCard.innerHTML = `
      <div class="card-img-wrapper">
        <img src="${poster}" alt="${escapeHtml(movie.Title)}" loading="lazy">
        <span class="card-type-badge">${escapeHtml(movie.Type || "movie")}</span>
      </div>

      <div class="card-content">
        <h3 class="card-title">${escapeHtml(movie.Title)}</h3>

        <div class="card-info">
          <span class="card-date"><i class="far fa-calendar-alt"></i> ${escapeHtml(movie.Year)}</span>
        </div>
      </div>
    `;

    movieCard.addEventListener("click", () => {
      openMovieDetails(movie.imdbID);
    });

    moviesGrid.appendChild(movieCard);
    movieCard.style.transitionDelay = `${(index % 8) * 60}ms`;
    cardObserver.observe(movieCard);
  });
}

// Movie Details Modal
async function openMovieDetails(imdbID) {
  try {
    const response = await fetch(
      `${BASE_URL}?apikey=${API_KEY}&i=${imdbID}&plot=full`,
    );

    const movie = await response.json();

    currentMovie = { title: movie.Title, year: movie.Year };

    modalTitle.textContent = movie.Title;

    modalPoster.src =
      movie.Poster && movie.Poster !== "N/A" ? movie.Poster : NO_POSTER;

    modalYear.innerHTML = `
      <i class="far fa-calendar-alt"></i> ${movie.Year}
    `;

    modalRating.innerHTML = `
      <i class="fas fa-star"></i> ${movie.imdbRating || "N/A"}
    `;

    modalOverview.textContent = movie.Plot || "No description available.";

    modalGenres.innerHTML = "";

    if (movie.Genre) {
      movie.Genre.split(", ").forEach((genre) => {
        const tag = document.createElement("span");
        tag.classList.add("genre-tag");
        tag.textContent = genre.trim();
        modalGenres.appendChild(tag);
      });
    }

    movieModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  } catch (error) {
    console.error(error);
  }
}

// Close Modal
function closeModal() {
  movieModal.classList.add("hidden");
  document.body.style.overflow = "auto";
  closeTrailer();
}

// =====================================
// TRAILER (YouTube search + embed)
// =====================================

async function findTrailerVideoId(title, year) {
  const query = `${title} ${year} official trailer`;

  const url = `${YOUTUBE_SEARCH_URL}?part=snippet&type=video&maxResults=1&videoEmbeddable=true&q=${encodeURIComponent(
    query,
  )}&key=${YOUTUBE_API_KEY}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`YouTube search failed: ${response.status}`);
  }

  const data = await response.json();

  if (!data.items || data.items.length === 0) {
    return null;
  }

  return data.items[0].id.videoId;
}

async function openTrailer() {
  trailerStage.classList.remove("hidden");
  trailerFrame.innerHTML = "";
  trailerStatus.classList.remove("hidden");
  trailerStatus.innerHTML = `
    <div class="spinner"></div>
    <p>Finding the trailer for ${escapeHtml(currentMovie.title)}...</p>
  `;

  // Trigger curtain-open transition on the next frame so it animates from closed state
  requestAnimationFrame(() => {
    trailerStage.classList.add("opening");
  });

  try {
    const videoId = await findTrailerVideoId(
      currentMovie.title,
      currentMovie.year,
    );

    if (!videoId) {
      trailerStatus.innerHTML = `
        <i class="fas fa-film"></i>
        <p>No trailer found for "${escapeHtml(currentMovie.title)}".</p>
      `;
      return;
    }

    trailerFrame.innerHTML = `
      <iframe
        src="https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0"
        title="${escapeHtml(currentMovie.title)} trailer"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
      ></iframe>
    `;
    trailerStatus.classList.add("hidden");
  } catch (error) {
    console.error(error);
    trailerStatus.innerHTML = `
      <i class="fas fa-exclamation-circle"></i>
      <p>Couldn't load the trailer right now. Please try again later.</p>
    `;
  }
}

function closeTrailer() {
  if (trailerStage.classList.contains("hidden")) return;

  trailerStage.classList.remove("opening");

  window.setTimeout(() => {
    trailerStage.classList.add("hidden");
    trailerFrame.innerHTML = "";
  }, 400);
}

// Event Listeners
function setupEventListeners() {
  closeModalBtn.addEventListener("click", closeModal);

  playTrailerBtn.addEventListener("click", openTrailer);
  closeTrailerBtn.addEventListener("click", closeTrailer);

  window.addEventListener("click", (e) => {
    if (e.target.classList.contains("modal-backdrop")) {
      closeModal();
    }

    if (
      navbar.classList.contains("nav-open") &&
      !e.target.closest(".nav-container")
    ) {
      closeMobileMenu();
    }
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !movieModal.classList.contains("hidden")) {
      if (!trailerStage.classList.contains("hidden")) {
        closeTrailer();
      } else {
        closeModal();
      }
    }
  });

  let searchTimeout;

  searchInput.addEventListener("input", (e) => {
    clearTimeout(searchTimeout);

    const query = e.target.value.trim();

    searchClear.classList.toggle("hidden", query.length === 0);

    searchTimeout = setTimeout(() => {
      if (query) {
        fetchMovies(query, `Search Results for "${query}"`);
      } else {
        fetchMovies("Avengers", "Popular Movies");
      }
    }, 400);
  });

  searchClear.addEventListener("click", () => {
    searchInput.value = "";
    searchClear.classList.add("hidden");
    fetchMovies("Avengers", "Popular Movies");
    searchInput.focus();
  });

  navHome.addEventListener("click", (e) => {
    e.preventDefault();
    setActiveNavLink(navHome);
    fetchMovies("Avengers", "Popular Movies");
    window.scrollTo({ top: 0, behavior: "smooth" });
    closeMobileMenu();
  });

  navPopular.addEventListener("click", (e) => {
    e.preventDefault();
    setActiveNavLink(navPopular);
    fetchMovies("Batman", "Popular Movies");
    document
      .getElementById("movies-section")
      .scrollIntoView({ behavior: "smooth" });
    closeMobileMenu();
  });

  navTopRated.addEventListener("click", (e) => {
    e.preventDefault();
    setActiveNavLink(navTopRated);
    fetchMovies("Inception", "Top Rated Movies");
    document
      .getElementById("movies-section")
      .scrollIntoView({ behavior: "smooth" });
    closeMobileMenu();
  });

  navAbout.addEventListener("click", () => {
    setActiveNavLink(navAbout);
    closeMobileMenu();
  });

  navToggle.addEventListener("click", () => {
    const isOpen = navbar.classList.toggle("nav-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.innerHTML = isOpen
      ? '<i class="fas fa-xmark"></i>'
      : '<i class="fas fa-bars"></i>';
  });

  window.addEventListener("scroll", () => {
    if (window.scrollY > 400) {
      backToTopBtn.classList.add("show");
    } else {
      backToTopBtn.classList.remove("show");
    }

    if (window.scrollY > 60) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });

  backToTopBtn.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
}

// Navbar Active Link
function setActiveNavLink(activeLink) {
  navLinks.forEach((link) => {
    link.classList.remove("active");
  });

  if (activeLink) {
    activeLink.classList.add("active");
  }
}

// Collapses the mobile hamburger panel, used after any nav action on small screens
function closeMobileMenu() {
  navbar.classList.remove("nav-open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.innerHTML = '<i class="fas fa-bars"></i>';
}

// Loader & Error
function showLoader() {
  loader.classList.remove("hidden");
}

function hideLoader() {
  loader.classList.add("hidden");
}

function showError() {
  errorMessage.classList.remove("hidden");
}

function hideError() {
  errorMessage.classList.add("hidden");
}
