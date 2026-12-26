/**
 * COMBO - Dynamic Product Bundle Management System
 * Course: AIUB Web Technologies Lab
 * Clean, Simple, Topic-based JavaScript
 * ==============================================================================
 */


// 1. GLOBAL STATE & BASE PRICES

const shirtPrice = 1250;
const tshirtPrice = 750;
const pantPrice = 1250;

let isShirtSelected = true;
let isTshirtSelected = true;
let isPantSelected = true;

let shirtColor = "Maroon";
let tshirtColor = "White";
let pantColor = "Maroon";

let selectedSize = "M";
let quantity = 1;
let selectedTier = "fullCombo";
let currentFinalPrice = 2990;

let cart = [];

// ==============================================================================
// 2. PAGE INITIALIZATION
// ==============================================================================
document.addEventListener("DOMContentLoaded", function () {
    loadCart();
    setupEventListeners();
    setupGallery();
    setupSwatches();
    setupSizeButtons();
    checkLoginStatus();
    calculatePrice();
});

// ==============================================================================
// 3. ATTACH ALL DOM EVENT LISTENERS
// ==============================================================================
function setupEventListeners() {
    // Tier Selection (Radio Pills)
    let tierPills = document.querySelectorAll(".tier-pill");
    tierPills.forEach(function (pill) {
        pill.onclick = function () {
            let radio = pill.querySelector("input[type='radio']");
            if (radio) {
                radio.checked = true;
                selectTier(radio.value);
            }
        };
    });

    // Checkboxes
    let chkShirt = document.getElementById("checkShirt");
    let chkTshirt = document.getElementById("checkTshirt");
    let chkPant = document.getElementById("checkPant");

    if (chkShirt) chkShirt.onchange = function () { toggleProduct("shirt"); };
    if (chkTshirt) chkTshirt.onchange = function () { toggleProduct("tshirt"); };
    if (chkPant) chkPant.onchange = function () { toggleProduct("pant"); };

    // Quantity Counter Buttons
    let btnMinus = document.getElementById("qtyMinus");
    let btnPlus = document.getElementById("qtyPlus");

    if (btnMinus) btnMinus.onclick = function () { changeQuantity(-1); };
    if (btnPlus) btnPlus.onclick = function () { changeQuantity(1); };

    // Add to Cart & Drawer Buttons
    let btnAddCart = document.getElementById("addToCartBtn");
    let btnOpenCart = document.getElementById("openCartBtn");
    let btnCloseCart = document.getElementById("closeCartBtn");
    let overlayCart = document.getElementById("cartOverlay");
    let btnCheckout = document.getElementById("checkoutBtn");

    if (btnAddCart) btnAddCart.onclick = addToCart;
    if (btnOpenCart) btnOpenCart.onclick = openCart;
    if (btnCloseCart) btnCloseCart.onclick = closeCart;
    if (overlayCart) overlayCart.onclick = closeCart;
    if (btnCheckout) btnCheckout.onclick = checkout;
}

// ==============================================================================
// 4. PRICE & DISCOUNT CALCULATION
// ==============================================================================
function calculatePrice() {
    let subtotal = 0;
    let selectedCount = 0;

    if (isShirtSelected) { subtotal += shirtPrice; selectedCount++; }
    if (isTshirtSelected) { subtotal += tshirtPrice; selectedCount++; }
    if (isPantSelected) { subtotal += pantPrice; selectedCount++; }

    // Discount: 3 items = 8% OFF, 2 items = 5% OFF, 1 item = 0% OFF
    let discountPercent = 0;
    if (selectedCount === 3) {
        discountPercent = 8;
    } else if (selectedCount === 2) {
        discountPercent = 5;
    } else {
        discountPercent = 0;
    }

    let originalTotal = subtotal * quantity;
    let discountAmount = Math.round((originalTotal * discountPercent) / 100);
    currentFinalPrice = originalTotal - discountAmount;

    // Update DOM texts
    let elDiscounted = document.getElementById("discountedPrice");
    let elOriginal = document.getElementById("originalPrice");
    let elBadge = document.getElementById("discountBadge");

    if (elDiscounted) elDiscounted.innerText = "৳ " + currentFinalPrice.toLocaleString();
    if (elOriginal) elOriginal.innerText = "৳ " + originalTotal.toLocaleString();
    if (elBadge) elBadge.innerText = discountPercent + "% OFF";
}

// ==============================================================================
// 5. BUNDLE TIER SELECTION
// ==============================================================================
function selectTier(tierName) {
    selectedTier = tierName;

    if (tierName === "fullCombo") {
        isShirtSelected = true;
        isTshirtSelected = true;
        isPantSelected = true;
    } else if (tierName === "any2") {
        // Keep current 2 if 2 were already selected, otherwise default to Shirt + T-shirt
        let count = (isShirtSelected ? 1 : 0) + (isTshirtSelected ? 1 : 0) + (isPantSelected ? 1 : 0);
        if (count !== 2) {
            isShirtSelected = true;
            isTshirtSelected = true;
            isPantSelected = false;
        }
    } else if (tierName === "single") {
        isShirtSelected = true;
        isTshirtSelected = false;
        isPantSelected = false;
    }

    updateCheckboxes();
    updateTierPillsUI(tierName);
    calculatePrice();
}

function updateTierPillsUI(tierName) {
    let pills = document.querySelectorAll(".tier-pill");
    pills.forEach(function (pill) {
        let radio = pill.querySelector("input[type='radio']");
        if (radio && radio.value === tierName) {
            pill.classList.add("active");
            radio.checked = true;
        } else {
            pill.classList.remove("active");
        }
    });
}

function updateCheckboxes() {
    let chkShirt = document.getElementById("checkShirt");
    let chkTshirt = document.getElementById("checkTshirt");
    let chkPant = document.getElementById("checkPant");

    if (chkShirt) chkShirt.checked = isShirtSelected;
    if (chkTshirt) chkTshirt.checked = isTshirtSelected;
    if (chkPant) chkPant.checked = isPantSelected;

    toggleCardSelectedClass("itemCardShirt", isShirtSelected);
    toggleCardSelectedClass("itemCardTshirt", isTshirtSelected);
    toggleCardSelectedClass("itemCardPant", isPantSelected);
}

function toggleCardSelectedClass(cardId, isSelected) {
    let card = document.getElementById(cardId);
    if (card) {
        if (isSelected) card.classList.add("selected");
        else card.classList.remove("selected");
    }
}

// ==============================================================================
// 6. PRODUCT CHECKBOX TOGGLE
// ==============================================================================
function toggleProduct(product) {
    if (product === "shirt") isShirtSelected = !isShirtSelected;
    if (product === "tshirt") isTshirtSelected = !isTshirtSelected;
    if (product === "pant") isPantSelected = !isPantSelected;

    // Check count and auto-adjust tier
    let count = (isShirtSelected ? 1 : 0) + (isTshirtSelected ? 1 : 0) + (isPantSelected ? 1 : 0);
    if (count === 3) selectedTier = "fullCombo";
    else if (count === 2) selectedTier = "any2";
    else selectedTier = "single";

    updateCheckboxes();
    updateTierPillsUI(selectedTier);
    calculatePrice();
}

// ==============================================================================
// 7. COLOR SWATCHES & IMAGE PREVIEW
// ==============================================================================
function setupSwatches() {
    let swatches = document.querySelectorAll(".swatch-btn");
    swatches.forEach(function (btn) {
        btn.onclick = function () {
            let product = btn.getAttribute("data-product");
            let color = btn.getAttribute("data-color");
            selectColor(product, color, btn);
        };
    });
}

function selectColor(product, colorName, clickedBtn) {
    if (product === "shirt") shirtColor = colorName;
    else if (product === "tshirt") tshirtColor = colorName;
    else if (product === "pant") pantColor = colorName;

    // Swap preview image (Color changes preview only, price is fixed)
    let colorKey = colorName.toLowerCase().replace(" ", "");
    let imgSrc = "assets/images/" + product + "-" + colorKey + ".jpg";

    let cap = product.charAt(0).toUpperCase() + product.slice(1);
    let previewImg = document.getElementById("previewImg" + cap);
    if (previewImg) {
        previewImg.src = imgSrc;
    }

    // Active border on clicked swatch
    let parent = clickedBtn.parentElement;
    if (parent) {
        let siblings = parent.querySelectorAll(".swatch-btn");
        siblings.forEach(s => s.classList.remove("active"));
        clickedBtn.classList.add("active");
    }
}

// ==============================================================================
// 8. SIZE SELECTION
// ==============================================================================
function setupSizeButtons() {
    let sizeButtons = document.querySelectorAll(".size-chip");
    sizeButtons.forEach(function (btn) {
        btn.onclick = function () {
            selectedSize = btn.getAttribute("data-size");
            sizeButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
        };
    });
}

// ==============================================================================
// 9. QUANTITY STEPPER
// ==============================================================================
function changeQuantity(change) {
    quantity += change;
    if (quantity < 1) quantity = 1;

    let elQty = document.getElementById("qtyVal");
    if (elQty) elQty.innerText = quantity;

    calculatePrice();
}

// ==============================================================================
// 10. VISUAL GALLERY THUMBNAILS
// ==============================================================================
function setupGallery() {
    let thumbnails = document.querySelectorAll(".thumb-btn");
    let mainImg = document.getElementById("mainFeaturedImg");

    thumbnails.forEach(function (thumb) {
        thumb.onclick = function () {
            let targetImg = thumb.getAttribute("data-img");
            if (mainImg && targetImg) {
                mainImg.src = targetImg;
            }
            thumbnails.forEach(t => t.classList.remove("active"));
            thumb.classList.add("active");
        };
    });
}

// ==============================================================================
// 11. SHOPPING CART & LOCALSTORAGE (Topic 23 & 24)
// ==============================================================================
function loadCart() {
    let saved = localStorage.getItem("combo_cart");
    cart = saved ? JSON.parse(saved) : [];
    updateCartCount();
}

function saveCart() {
    localStorage.setItem("combo_cart", JSON.stringify(cart));
}

function updateCartCount() {
    let badge = document.getElementById("cartCount");
    if (badge) badge.innerText = cart.length;
}

function addToCart() {
    // Gather selected items
    let chosenItems = [];
    if (isShirtSelected) chosenItems.push("Shirt (" + shirtColor + ")");
    if (isTshirtSelected) chosenItems.push("T-shirt (" + tshirtColor + ")");
    if (isPantSelected) chosenItems.push("Pant (" + pantColor + ")");

    if (chosenItems.length === 0) {
        alert("Please select at least one item to add to cart!");
        return;
    }

    let bundleItem = {
        id: Date.now(),
        tierName: selectedTier === "fullCombo" ? "Full Combo (8% OFF)" : (selectedTier === "any2" ? "Any 2 Items (5% OFF)" : "Single Item"),
        itemsSummary: chosenItems.join(", "),
        size: selectedSize,
        quantity: quantity,
        price: currentFinalPrice
    };

    cart.push(bundleItem);
    saveCart();
    updateCartCount();
    renderCart();
    openCart();
}

function renderCart() {
    let container = document.getElementById("cartItemsContainer");
    let subtotalEl = document.getElementById("cartSubtotal");
    let grandTotalEl = document.getElementById("cartGrandTotal");
    let emptyMsg = document.getElementById("cartEmptyMsg");

    if (!container) return;

    if (cart.length === 0) {
        container.innerHTML = "";
        if (emptyMsg) emptyMsg.style.display = "block";
        if (subtotalEl) subtotalEl.innerText = "৳ 0";
        if (grandTotalEl) grandTotalEl.innerText = "৳ 0";
        return;
    }

    if (emptyMsg) emptyMsg.style.display = "none";
    let html = "";
    let total = 0;

    for (let i = 0; i < cart.length; i++) {
        let item = cart[i];
        total += item.price;
        html += '<div class="cart-item-row">' +
                    '<div class="cart-item-info">' +
                        '<h4>' + item.tierName + '</h4>' +
                        '<p>' + item.itemsSummary + '</p>' +
                        '<p>Size: ' + item.size + ' | Qty: ' + item.quantity + '</p>' +
                        '<div class="cart-item-price">৳ ' + item.price.toLocaleString() + '</div>' +
                    '</div>' +
                    '<button type="button" class="cart-item-del-btn" onclick="removeCartItem(' + i + ')">Remove</button>' +
                '</div>';
    }

    container.innerHTML = html;
    if (subtotalEl) subtotalEl.innerText = "৳ " + total.toLocaleString();
    if (grandTotalEl) grandTotalEl.innerText = "৳ " + total.toLocaleString();
}

function removeCartItem(index) {
    cart.splice(index, 1);
    saveCart();
    updateCartCount();
    renderCart();
}

function openCart() {
    let drawer = document.getElementById("cartDrawer");
    let overlay = document.getElementById("cartOverlay");
    if (drawer) drawer.style.display = "flex";
    if (overlay) overlay.style.display = "block";
}

function closeCart() {
    let drawer = document.getElementById("cartDrawer");
    let overlay = document.getElementById("cartOverlay");
    if (drawer) drawer.style.display = "none";
    if (overlay) overlay.style.display = "none";
}

async function checkout() {
    if (cart.length === 0) {
        alert("Your cart is currently empty! Build a combo first.");
        return;
    }

    // Check if user is logged in
    let userRaw = localStorage.getItem("combo_auth_user");
    if (!userRaw) {
        alert("Please login first to place an order.");
        window.location.href = "login.php";
        return;
    }

    let firstItem = cart[0];
    let totalAmount = cart.reduce((sum, item) => sum + item.price, 0);
    let allItems = cart.map(item => item.itemsSummary).join(" | ");

    try {
        // Send order data to PHP API
        let res = await fetch("api/place_order.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                tierName: firstItem.tierName,
                itemsSummary: allItems,
                size: firstItem.size,
                quantity: firstItem.quantity,
                total: totalAmount
            })
        });
        let data = await res.json();

        if (data.success) {
            alert("🎉 Order placed successfully! Order ID: " + data.orderId);
            // Clear the cart after success
            cart = [];
            saveCart();
            updateCartCount();
            renderCart();
            closeCart();
        } else {
            alert("❌ " + data.message);
        }
    } catch (err) {
        alert("Server error: " + err.message);
    }
}

// ==============================================================================
// 12. LOGIN / AUTH STATUS CHECK (Topic 24 & 25)
// ==============================================================================
function checkLoginStatus() {
    let navDashboardLink = document.getElementById("navDashboardLink");
    if (navDashboardLink) {
        navDashboardLink.onclick = function (e) {
            let currentUser = localStorage.getItem("combo_auth_user");
            if (!currentUser) {
                e.preventDefault();
                alert("Please sign in first to access the Dashboard!");
                window.location.href = "login.html";
            }
        };
    }
}
