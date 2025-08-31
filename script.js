import { createClient } from 'https://cdn.skypack.dev/@sanity/client';

const client = createClient({
    projectId: 'l8hk5bw7', 
    dataset: 'reshab_chaubey_portfoliocms',
    useCdn: true,
    apiVersion: '2024-01-01',
});

// --- DOM Element References ---
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxClose = document.querySelector('.lightbox-close');
const lightboxPrev = document.querySelector('.lightbox-prev');
const lightboxNext = document.querySelector('.lightbox-next');
const galleryContainer = document.getElementById('gallery-container');
const progressContainer = document.getElementById('lightbox-progress-container');
const heroTitleElement = document.getElementById('hero-title');
const sectionHeadings = document.querySelectorAll('.section-heading');


// --- Lightbox State ---
let currentGalleryImages = [];
let currentImageIndex = 0;
let touchStartX = 0;

// --- Main Functions ---
async function fetchAndBuildPage() {
    initHeaderScroll();
    await fetchHomepageContent();
    await fetchAboutContent();
    await fetchPortfolioGalleries();
    await fetchContactInfo();
    animateHeroTitle();
    observeSectionHeadings();
}

function animateHeroTitle() {
    if (heroTitleElement) {
        setTimeout(() => {
            heroTitleElement.classList.add('animate');
        }, 300); 
    }
}

function observeSectionHeadings() {
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    sectionHeadings.forEach(heading => {
        observer.observe(heading);
    });
}

// --- RESTORED ENHANCED LIGHTBOX LOGIC ---
function preloadImage(url) {
    const img = new Image();
    img.src = url;
}

function showImage(index) {
    if (!currentGalleryImages || currentGalleryImages.length === 0) return;

    lightboxImg.style.opacity = '0';
    setTimeout(() => {
        lightboxImg.src = currentGalleryImages[index] + '?w=1920&q=90&auto=format';
        lightboxImg.onload = () => {
            lightboxImg.style.opacity = '1';
        };
        updateProgressBars(index, currentGalleryImages.length);
lightboxCaption.textContent = ''; // Clear the old text caption
        currentImageIndex = index;

        const nextIndex = (index + 1) % currentGalleryImages.length;
        const prevIndex = (index - 1 + currentGalleryImages.length) % currentGalleryImages.length;
        preloadImage(currentGalleryImages[nextIndex] + '?w=1920&q=90&auto=format');
        preloadImage(currentGalleryImages[prevIndex] + '?w=1920&q=90&auto=format');
    }, 200);
}

function openLightbox(gallery) {
    if (!lightbox || !gallery.galleryImages || gallery.galleryImages.length === 0) return;
    currentGalleryImages = gallery.galleryImages;
    showImage(0);
    lightbox.classList.add('visible');
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    lightbox.classList.remove('visible');
    document.body.style.overflow = '';
}

function showNextImage() {
    let nextIndex = currentImageIndex + 1;
    if (nextIndex >= currentGalleryImages.length) { nextIndex = 0; }
    showImage(nextIndex);
}

function showPrevImage() {
    let prevIndex = currentImageIndex - 1;
    if (prevIndex < 0) { prevIndex = currentGalleryImages.length - 1; }
    showImage(prevIndex);
}

function observeGalleryItems() {
    const elements = document.querySelectorAll('.gallery-item');
    const observer = new IntersectionObserver(entries => {
        entries.forEach((entry, i) => {
            if (entry.isIntersecting) {
                entry.target.style.transitionDelay = `${i * 100}ms`;
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });
    elements.forEach(el => observer.observe(el));
}

// --- Event Listeners ---
if(lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
if(lightboxPrev) lightboxPrev.addEventListener('click', showPrevImage);
if(lightboxNext) lightboxNext.addEventListener('click', showNextImage);
if(lightbox) {
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) { closeLightbox(); } });
    lightbox.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; });
    lightbox.addEventListener('touchend', (e) => {
        let touchEndX = e.changedTouches[0].clientX;
        if (touchStartX - touchEndX > 50) { showNextImage(); } 
        else if (touchEndX - touchStartX > 50) { showPrevImage(); }
    });
}
document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('visible')) {
        if (e.key === 'ArrowRight') showNextImage();
        if (e.key === 'ArrowLeft') showPrevImage();
        if (e.key === 'Escape') closeLightbox();
    }
});

// --- Pasted other functions for completeness ---
function initHeaderScroll() { const header = document.querySelector('header'); if (!header) return; window.addEventListener('scroll', () => { if (window.scrollY > 50) { header.classList.add('scrolled'); } else { header.classList.remove('scrolled'); } }); }
async function fetchHomepageContent() { const query = `*[_type == "homepage"][0]{ heroTitle, heroSubtitle, "heroImageUrl": heroImage.asset->url }`; const homepage = await client.fetch(query).catch(err => console.error(err)); if (!homepage) return; const heroBg = document.querySelector('.hero-background'); const heroSubtitleElement = document.getElementById('hero-subtitle'); if (homepage.heroImageUrl && heroBg) { heroBg.style.backgroundImage = `url(${homepage.heroImageUrl})`; setTimeout(() => { heroBg.classList.add('pan-effect'); }, 100); } if (homepage.heroSubtitle && heroSubtitleElement) heroSubtitleElement.innerHTML = homepage.heroSubtitle.replace(/\n/g, '<br>'); }
async function fetchAboutContent() { const query = `*[_type == "aboutMe"][0]{ title, "bioText": bio, "profileImageUrl": profileImage.asset->url }`; const about = await client.fetch(query).catch(err => console.error(err)); if (!about) return; const profilePhoto = document.getElementById('profile-photo'); const aboutTitle = document.getElementById('about-title'); const aboutText = document.getElementById('about-text-content'); if (about.profileImageUrl && profilePhoto) profilePhoto.src = about.profileImageUrl + '?w=400&h=500&fit=crop&auto=format'; if (about.title && aboutTitle) aboutTitle.textContent = about.title; if (about.bioText && aboutText) aboutText.textContent = about.bioText; }
async function fetchPortfolioGalleries() { const query = `*[_type == "portfolioGallery"]{ title, "coverImageUrl": coverImage.asset->url, "genre": genre->title, "galleryImages": gallery[].asset->url }`; const galleries = await client.fetch(query).catch(err => console.error(err)); if (!galleryContainer || !galleries) return; galleryContainer.innerHTML = ''; galleries.forEach(gallery => { const item = document.createElement('div'); item.className = 'gallery-item'; const coverImageUrl = gallery.coverImageUrl + '?w=1200&q=85&auto=format'; item.innerHTML = `<img src="${coverImageUrl}" alt="${gallery.title}"><div class="gallery-item-info"><h3>${gallery.title}</h3><span class="genre">${gallery.genre}</span></div>`; item.addEventListener('click', () => openLightbox(gallery)); galleryContainer.appendChild(item); }); observeGalleryItems(); }
async function fetchContactInfo() { const query = `*[_type == "siteSettings"][0]`; const settings = await client.fetch(query).catch(err => console.error(err)); if (!settings) return; const container = document.getElementById('contact-links-container'); container.innerHTML = ''; if (settings.email) { container.innerHTML += `<a href="mailto:${settings.email}" class="contact-icon email" title="Email"><i class="fas fa-envelope"></i></a>`; } if (settings.phone) { container.innerHTML += `<a href="tel:${settings.phone}" class="contact-icon phone" title="Call"><i class="fas fa-phone"></i></a>`; } if (settings.whatsapp) { container.innerHTML += `<a href="https://wa.me/${settings.whatsapp}" target="_blank" class="contact-icon whatsapp" title="WhatsApp"><i class="fab fa-whatsapp"></i></a>`; } if (settings.instagram) { container.innerHTML += `<a href="${settings.instagram}" target="_blank" class="contact-icon instagram" title="Instagram"><i class="fab fa-instagram"></i></a>`; const headerInstaLink = document.getElementById('header-instagram-link'); if (headerInstaLink) { headerInstaLink.href = settings.instagram; } } if (settings.facebook) { container.innerHTML += `<a href="${settings.facebook}" target="_blank" class="contact-icon facebook" title="Facebook"><i class="fab fa-facebook-f"></i></a>`; } if (settings.linkedin) { container.innerHTML += `<a href="${settings.linkedin}" target="_blank" class="contact-icon linkedin" title="LinkedIn"><i class="fab fa-linkedin-in"></i></a>`; } }

function updateProgressBars(index, total) {
    if (!progressContainer) return;
    progressContainer.innerHTML = '';
    for (let i = 0; i < total; i++) {
        const bar = document.createElement('div');
        bar.className = 'progress-bar';
        if (i === index) {
            bar.classList.add('active');
        }
        progressContainer.appendChild(bar);
    }
}

// --- Run all functions ---
document.addEventListener('DOMContentLoaded', fetchAndBuildPage);