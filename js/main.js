/* Navigation, contact form and scroll animations. */
document.documentElement.classList.add("js");

function setupNavigation() {
    const toggle = document.querySelector(".menu-toggle");
    const navigation = document.querySelector(".site-nav");
    if (!toggle || !navigation) return;
    const header = toggle.closest(".site-header");

    function closeMenu(returnFocus = false) {
        toggle.setAttribute("aria-expanded", "false");
        navigation.classList.remove("is-open");
        toggle.innerHTML = 'Menu <span class="menu-icon" aria-hidden="true"></span>';
        if (returnFocus) toggle.focus();
    }

    toggle.addEventListener("click", () => {
        const isOpen = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!isOpen));
        navigation.classList.toggle("is-open", !isOpen);
        toggle.innerHTML = isOpen
            ? 'Menu <span class="menu-icon" aria-hidden="true"></span>'
            : 'Close <span class="menu-icon" aria-hidden="true"></span>';
    });

    navigation.addEventListener("click", (event) => {
        if (event.target.closest("a")) closeMenu();
    });

    document.addEventListener("focusin", (event) => {
        if (toggle.getAttribute("aria-expanded") === "true" && !header.contains(event.target)) {
            closeMenu();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
            closeMenu(true);
        }
    });

    document.addEventListener("click", (event) => {
        if (!event.target.closest(".site-header")) closeMenu();
    });

    const desktop = window.matchMedia("(min-width: 761px)");
    desktop.addEventListener("change", () => closeMenu());
}

setupNavigation();

function setupContactForm() {
    const form = document.querySelector(".contact-form");
    if (!form) return;

    const topic = form.elements.namedItem("topic");
    const otherTopic = form.elements.namedItem("otherTopic");
    const otherTopicField = document.getElementById("other-topic-field");
    const requestedTopic = new URLSearchParams(window.location.search).get("topic");
    const matchingOption = Array.from(topic.options).find((option) => option.dataset.topic === requestedTopic);

    if (matchingOption) topic.value = matchingOption.value;

    function updateOtherTopic() {
        const showOtherTopic = topic.value === "Other";
        otherTopicField.hidden = !showOtherTopic;
        otherTopic.disabled = !showOtherTopic;
    }

    topic.addEventListener("change", updateOtherTopic);
    window.addEventListener("pageshow", updateOtherTopic);
    updateOtherTopic();
}

setupContactForm();

function setupReveal() {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || !("IntersectionObserver" in window) || !Element.prototype.animate) return;

    const selectors = [
        ".hero__content", ".page-hero__layout > *", ".page-hero > .container > h1",
        ".page-hero > .container > h1 + p", ".section-intro > *", ".section-heading",
        ".class-card", ".coach-card", ".membership-description", ".membership-plan",
        ".timetable-section .container", ".family-section .container", ".contact-info__item",
        ".contact-form", ".cta-inner > *"
    ];
    const pending = new Set(document.querySelectorAll(selectors.join(", ")));
    const running = new Map();
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(({ target, isIntersecting }) => {
            if (!isIntersecting) return;
            observer.unobserve(target);
            pending.delete(target);
            const siblings = [...target.parentElement.children].filter((item) =>
                item.matches(".class-card, .coach-card")
            );
            const delay = Math.max(0, siblings.indexOf(target)) * 100;
            const animation = target.animate([
                { opacity: 0, transform: "translateY(40px)" },
                { opacity: 1, transform: "translateY(0)" }
            ], { duration: 800, easing: "ease", delay, fill: "backwards" });
            running.set(target, animation);
            animation.onfinish = () => running.delete(target);
        });
    }, { rootMargin: "0px 0px -50px 0px", threshold: 0 });

    pending.forEach((element) => observer.observe(element));

    function revealTarget(element) {
        if (!element) return;
        pending.forEach((target) => {
            if (target === element || target.contains(element) || element.contains(target)) {
                observer.unobserve(target);
                pending.delete(target);
            }
        });
        running.forEach((animation, target) => {
            if (target === element || target.contains(element) || element.contains(target)) {
                animation.cancel();
                running.delete(target);
            }
        });
    }

    function revealHash() {
        let id;
        try { id = decodeURIComponent(window.location.hash.slice(1)); } catch { return; }
        revealTarget(document.getElementById(id));
    }

    document.addEventListener("focusin", (event) => revealTarget(event.target));
    window.addEventListener("hashchange", revealHash);
    revealHash();
    motion.addEventListener("change", ({ matches }) => {
        if (!matches) return;
        observer.disconnect();
        pending.clear();
        running.forEach((animation) => animation.cancel());
        running.clear();
    });
}

setupReveal();
