
// NAYA GOOD SALES WELCOME POPUP

const welcomePopup = document.getElementById("welcomePopup");
const closePopup = document.getElementById("closePopup");

if (welcomePopup && closePopup) {

    // Show popup only on the first visit
    if (!localStorage.getItem("nayaWelcomeSeen")) {
        setTimeout(function () {
            welcomePopup.style.display = "flex";
        }, 700);
    }

    // Close popup
    function hideWelcomePopup() {
        welcomePopup.style.display = "none";
        localStorage.setItem("nayaWelcomeSeen", "true");
    }

    closePopup.addEventListener("click", hideWelcomePopup);

    // Close when clicking outside the popup
    welcomePopup.addEventListener("click", function (event) {
        if (event.target === welcomePopup) {
            hideWelcomePopup();
        }
    });

    // Close when visitor chooses to explore
    const exploreLink = welcomePopup.querySelector('a[href="#products"]');

    if (exploreLink) {
        exploreLink.addEventListener("click", hideWelcomePopup);
    }
}
