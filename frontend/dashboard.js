
// // ===============================
// // SELLER SUBSCRIPTION SYSTEM
// // ===============================

// let selectedSubscription = null;

// const subscriptionOverlay = document.getElementById("subscriptionOverlay");
// const closeSubscription = document.getElementById("closeSubscription");

// // Open subscription popup
// function openSubscription() {
//     subscriptionOverlay.style.display = "flex";
// }

// // Close subscription popup
// closeSubscription.addEventListener("click", function () {
//     subscriptionOverlay.style.display = "none";
// });

// // Select a subscription plan
// function selectSubscription(plan, price) {
//     selectedSubscription = {
//         plan: plan,
//         price: price
//     };

//     subscriptionOverlay.style.display = "none";

//     alert(
//         "You selected the " + plan +
//         " subscription for $" + price +
//         ". Payment popup is coming next."
//     );
// }

// // Close popup when clicking outside
// subscriptionOverlay.addEventListener("click", function (event) {
//     if (event.target === subscriptionOverlay) {
//         subscriptionOverlay.style.display = "none";
//     }
// });

// =====================================
// SELLER SUBSCRIPTION SYSTEM
// =====================================

let selectedSubscription = null;

const subscriptionOverlay = document.getElementById("subscriptionOverlay");
const closeSubscription = document.getElementById("closeSubscription");

const paymentOverlay = document.getElementById("paymentOverlay");
const closePayment = document.getElementById("closePayment");

const paymentPlan = document.getElementById("paymentPlan");
const paymentPrice = document.getElementById("paymentPrice");

const walletAddress = "bc1qdch933ugc7hsf6wj2xfrn3u5fyjnnlca3fd9tf";

// Open subscription popup
function openSubscription() {
    subscriptionOverlay.style.display = "flex";
}

// Close subscription popup
closeSubscription.addEventListener("click", function () {
    subscriptionOverlay.style.display = "none";
});

// Close subscription when clicking outside
subscriptionOverlay.addEventListener("click", function (event) {
    if (event.target === subscriptionOverlay) {
        subscriptionOverlay.style.display = "none";
    }
});

// Select subscription plan
function selectSubscription(plan, price) {

    selectedSubscription = {
        plan: plan,
        price: price
    };

    paymentPlan.textContent = plan;
    paymentPrice.textContent = "$" + price;

    subscriptionOverlay.style.display = "none";
    paymentOverlay.style.display = "flex";
}

// Close payment popup
closePayment.addEventListener("click", function () {
    paymentOverlay.style.display = "none";
});

// Close payment popup when clicking outside
paymentOverlay.addEventListener("click", function (event) {
    if (event.target === paymentOverlay) {
        paymentOverlay.style.display = "none";
    }
});

// Copy BTC wallet address
document.getElementById("copyWallet").addEventListener("click", async function () {

    try {
        await navigator.clipboard.writeText(walletAddress);

        this.innerHTML = '<i class="bi bi-check-circle"></i> Address Copied';

    } catch (error) {
        alert("Unable to copy address. Please copy it manually.");
    }

});

// =====================================
// SUBMIT BITCOIN PAYMENT
// =====================================

const paymentForm = document.getElementById("paymentForm");

paymentForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const transactionId = document.getElementById("transactionId").value.trim();
    const paymentMessage = document.getElementById("paymentMessage");

    if (!selectedSubscription) {
        paymentMessage.textContent = "Please select a subscription plan first.";
        return;
    }

    const token = sessionStorage.getItem("sellerToken");

    if (!token) {
        paymentMessage.textContent = "Please log in again.";
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/api/payments", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({
                plan: selectedSubscription.plan,
                transactionId: transactionId
            })
        });

        const data = await response.json();
        console.log("Payment response:", data);

        paymentMessage.textContent = data.message;

        if (data.success) {
            paymentMessage.style.color = "green";
            paymentForm.reset();
            selectedSubscription = null;
        } else {
            paymentMessage.style.color = "red";
        }

    } catch (error) {
        console.error("Payment submission error:", error);
        paymentMessage.textContent = "Unable to connect to the server.";
        paymentMessage.style.color = "red";
    }
});

