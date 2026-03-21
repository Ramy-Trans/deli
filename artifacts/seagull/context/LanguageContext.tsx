import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { I18nManager } from "react-native";

export type LangCode = "en" | "ar" | "fr" | "de";

export interface Translation {
  home: string; menu: string; cart: string; orders: string; profile: string;
  account: string; preferences: string; support: string;
  personalInformation: string; savedAddresses: string; favorites: string;
  orderHistory: string; paymentMethods: string; promoCodes: string;
  darkMode: string; language: string; notifications: string;
  helpCenter: string; contactUs: string; aboutSeaGull: string;
  signOut: string; signInRegister: string; deleteAccount: string;
  loyaltyPoints: string; worth: string;
  bestSellers: string; allCategories: string; viewAll: string;
  addToCart: string; orderNow: string; addedToCart: string;
  myCart: string; emptyCart: string; browseMenu: string; checkout: string;
  subtotal: string; deliveryFee: string; total: string; placeOrder: string;
  myOrders: string; noOrders: string; trackOrder: string; orderDetails: string;
  myFavorites: string; noFavorites: string;
  selectLanguage: string; languageUpdated: string; restartRequired: string;
  deleteAccountTitle: string; deleteAccountMsg: string; deleteAccountConfirm: string;
  cancel: string; confirm: string; save: string; back: string; loading: string;
  searchMenu: string; searchPlaceholder: string;
  today: string; thisWeek: string; all: string;
  pending: string; confirmed: string; preparing: string; onTheWay: string; delivered: string; cancelled: string;
  address: string; notes: string; optional: string;
  version: string;
  exploreMenu: string;
  limitedOffer: string; featured: string; clearAll: string;
  orderSummary: string; serviceFee: string; taxLabel: string;
  proceedToCheckout: string; ourMenu: string;
  signInToSeeOrders: string; signIn: string; keepTrack: string;
  applyPromo: string; specialInstructions: string;
  reorder: string; track: string; moreItems: string;
  paymentPending: string; paymentConfirmed: string;
  readyForPickup: string; deliveryFailed: string; refundPending: string;
  orderPlaced: string; accepted: string; packed: string;
  waitingRider: string; riderAssigned: string; pickedUp: string;
  nearCustomer: string; arrived: string; completed: string; refunded: string;
  // Checkout
  orderType: string; delivery: string; pickup: string; deliveryAddress: string;
  enterDeliveryAddressPlaceholder: string; deliveryNotesPlaceholder: string;
  contactlessDelivery: string; kitchenRequestsPlaceholder: string;
  promoCode: string; enterPromoCodePlaceholder: string; apply: string;
  tipForRider: string; noTip: string; paymentMethod: string; discount: string; tip: string;
  // Confirmation dialogs
  areYouSureSignOut: string; cancelOrderConfirm: string; yesCancelOrder: string;
  removeCardConfirm: string; removeCard: string;
  deleteAddressConfirm: string; deleteAddress: string;
  turnOffAllMsg: string; turnOffAll: string; turnOff: string;
  // Order detail
  yourRider: string; orderProgress: string; itemsOrdered: string;
  cancelOrder: string; rate: string; noteLabel: string; orderNotFound: string;
  // Status labels and descriptions
  statusPaymentPendingLabel: string; statusPaymentPendingDesc: string;
  statusOrderAcceptedLabel: string; statusOrderAcceptedDesc: string;
  statusBeingPreparedLabel: string; statusBeingPreparedDesc: string;
  statusReadyForPickupLabel: string; statusReadyForPickupDesc: string;
  statusOnTheWayLabel: string; statusOnTheWayDesc: string;
  statusAlmostThereLabel: string; statusAlmostThereDesc: string;
  statusDeliveredLabel: string; statusDeliveredDesc: string;
  statusCancelledLabel: string; statusCancelledDesc: string;
  // Settings screens
  myAddresses: string; addNewAddress: string; setDefault: string;
  deleteLabel: string; remove: string; addCard: string;
  savedCards: string; cardHolder: string; expiryLabel: string; defaultLabel: string;
  homeAddress: string; workAddress: string; otherAddress: string;
  enterPromoCodeLabel: string; appliedCodes: string; availableOffers: string;
  use: string; appliedLabel: string; errorMsg: string;
  addressRequired: string; enterDeliveryAddressMsg: string;
  fullName: string; emailAddress: string; phoneNumber: string; saveChanges: string;
  enterYourName: string; enterYourEmail: string; profileUpdated: string;
  branch: string;
  // Contact screen
  selectTopicError: string; messageTooShort: string; messageSent: string;
  sendMessage: string; topicLabel: string; messageLabel: string;
}

const translations: Record<LangCode, Translation> = {
  en: {
    home: "Home", menu: "Menu", cart: "Cart", orders: "Orders", profile: "Profile",
    account: "ACCOUNT", preferences: "PREFERENCES", support: "SUPPORT",
    personalInformation: "Personal Information", savedAddresses: "Saved Addresses",
    favorites: "Favorites", orderHistory: "Order History", paymentMethods: "Payment Methods",
    promoCodes: "Promo Codes", darkMode: "Dark Mode", language: "Language",
    notifications: "Notifications", helpCenter: "Help Center", contactUs: "Contact Us",
    aboutSeaGull: "About Sea Gull", signOut: "Sign Out", signInRegister: "Sign In / Register",
    deleteAccount: "Delete Account", loyaltyPoints: "Loyalty Points", worth: "Worth EGP",
    bestSellers: "Best Sellers", allCategories: "All Categories", viewAll: "View All",
    addToCart: "Add to Cart", orderNow: "Order Now", addedToCart: "Added to cart",
    myCart: "My Cart", emptyCart: "Your cart is empty", browseMenu: "Browse Menu",
    checkout: "Checkout", subtotal: "Subtotal", deliveryFee: "Delivery Fee",
    total: "Total", placeOrder: "Place Order",
    myOrders: "My Orders", noOrders: "No orders yet", trackOrder: "Track Order",
    orderDetails: "Order Details", myFavorites: "My Favorites", noFavorites: "No favorites yet",
    selectLanguage: "Select your preferred language. All 4 languages are now supported.",
    languageUpdated: "Language Updated", restartRequired: "Please restart the app to apply changes.",
    deleteAccountTitle: "Delete Account", deleteAccountMsg: "This will permanently delete your account and all your data. This action cannot be undone.",
    deleteAccountConfirm: "Yes, Delete", cancel: "Cancel", confirm: "Confirm",
    save: "Save", back: "Back", loading: "Loading...",
    searchMenu: "Search Menu", searchPlaceholder: "Search dishes, categories…",
    today: "Today", thisWeek: "This Week", all: "All",
    pending: "Pending", confirmed: "Confirmed", preparing: "Preparing",
    onTheWay: "On the Way", delivered: "Delivered", cancelled: "Cancelled",
    address: "Address", notes: "Notes", optional: "Optional",
    version: "Sea Gull Restaurants v1.0",
    exploreMenu: "Explore our seafood menu and add your favorites",
    limitedOffer: "LIMITED OFFER", featured: "Featured", clearAll: "Clear all",
    orderSummary: "Order Summary", serviceFee: "Service fee", taxLabel: "Tax (14%)",
    proceedToCheckout: "Proceed to Checkout", ourMenu: "Our Menu",
    signInToSeeOrders: "Sign in to see your orders", signIn: "Sign In",
    keepTrack: "Keep track of your orders and deliveries",
    applyPromo: "Apply coupon / promo code",
    specialInstructions: "Special instructions (optional)...",
    reorder: "Reorder", track: "Track", moreItems: "more items",
    paymentPending: "Payment Pending", paymentConfirmed: "Payment Confirmed",
    readyForPickup: "Ready for Pickup", deliveryFailed: "Delivery Failed",
    refundPending: "Refund Pending", orderPlaced: "Order Placed",
    accepted: "Accepted", packed: "Packed", waitingRider: "Waiting for Rider",
    riderAssigned: "Rider Assigned", pickedUp: "Picked Up",
    nearCustomer: "Almost There", arrived: "Arrived",
    completed: "Completed", refunded: "Refunded",
    // Checkout
    orderType: "Order Type", delivery: "Delivery", pickup: "Pickup",
    deliveryAddress: "Delivery Address",
    enterDeliveryAddressPlaceholder: "Enter your delivery address...",
    deliveryNotesPlaceholder: "Delivery notes (floor, landmark...)",
    contactlessDelivery: "Contactless delivery",
    kitchenRequestsPlaceholder: "Any special requests for the kitchen...",
    promoCode: "Promo Code", enterPromoCodePlaceholder: "Enter promo code...", apply: "Apply",
    tipForRider: "Tip for Rider", noTip: "No tip", paymentMethod: "Payment Method",
    discount: "Discount", tip: "Tip",
    // Confirmations
    areYouSureSignOut: "Are you sure you want to sign out?",
    cancelOrderConfirm: "Are you sure you want to cancel this order?",
    yesCancelOrder: "Yes, Cancel",
    removeCardConfirm: "Remove this payment card?",
    removeCard: "Remove Card",
    deleteAddressConfirm: "Are you sure you want to delete this address?",
    deleteAddress: "Delete Address",
    turnOffAllMsg: "This will disable all notifications",
    turnOffAll: "Turn Off All", turnOff: "Turn Off",
    // Order detail
    yourRider: "Your Rider", orderProgress: "Order Progress", itemsOrdered: "Items Ordered",
    cancelOrder: "Cancel Order", rate: "Rate", noteLabel: "Note:", orderNotFound: "Order not found",
    // Status labels
    statusPaymentPendingLabel: "Payment Pending",
    statusPaymentPendingDesc: "Waiting for payment confirmation",
    statusOrderAcceptedLabel: "Order Accepted",
    statusOrderAcceptedDesc: "Restaurant has accepted your order",
    statusBeingPreparedLabel: "Being Prepared",
    statusBeingPreparedDesc: "The kitchen is working on your order",
    statusReadyForPickupLabel: "Ready for Pickup",
    statusReadyForPickupDesc: "Your order is ready and waiting for pickup",
    statusOnTheWayLabel: "On The Way",
    statusOnTheWayDesc: "Your rider is heading to you",
    statusAlmostThereLabel: "Almost There!",
    statusAlmostThereDesc: "Your rider is very close",
    statusDeliveredLabel: "Delivered!",
    statusDeliveredDesc: "Your order has been delivered. Enjoy!",
    statusCancelledLabel: "Cancelled",
    statusCancelledDesc: "This order was cancelled",
    // Settings
    myAddresses: "My Addresses", addNewAddress: "Add New Address", setDefault: "Set Default",
    deleteLabel: "Delete", remove: "Remove", addCard: "Add Card",
    savedCards: "SAVED CARDS", cardHolder: "Card Holder", expiryLabel: "Expires",
    defaultLabel: "Default", homeAddress: "Home", workAddress: "Work", otherAddress: "Other",
    enterPromoCodeLabel: "Enter a promo code", appliedCodes: "APPLIED CODES",
    availableOffers: "AVAILABLE OFFERS", use: "Use", appliedLabel: "Applied",
    errorMsg: "Error", addressRequired: "Address Required",
    enterDeliveryAddressMsg: "Please enter a delivery address.",
    fullName: "Full Name", emailAddress: "Email Address", phoneNumber: "Phone Number",
    saveChanges: "Save Changes", enterYourName: "Enter your name",
    enterYourEmail: "Enter your email", profileUpdated: "Profile updated successfully",
    branch: "Branch",
    selectTopicError: "Please select a topic for your message",
    messageTooShort: "Please describe your issue in at least 20 characters",
    messageSent: "Message sent! We'll reply within 2–4 hours.",
    sendMessage: "Send Message", topicLabel: "Topic", messageLabel: "Message",
  },
  ar: {
    home: "الرئيسية", menu: "القائمة", cart: "السلة", orders: "الطلبات", profile: "الملف",
    account: "الحساب", preferences: "التفضيلات", support: "الدعم",
    personalInformation: "المعلومات الشخصية", savedAddresses: "العناوين المحفوظة",
    favorites: "المفضلة", orderHistory: "سجل الطلبات", paymentMethods: "طرق الدفع",
    promoCodes: "كوبونات الخصم", darkMode: "الوضع الليلي", language: "اللغة",
    notifications: "الإشعارات", helpCenter: "مركز المساعدة", contactUs: "اتصل بنا",
    aboutSeaGull: "عن سي جال", signOut: "تسجيل الخروج", signInRegister: "تسجيل الدخول / التسجيل",
    deleteAccount: "حذف الحساب", loyaltyPoints: "نقاط الولاء", worth: "تساوي جنيه",
    bestSellers: "الأكثر مبيعاً", allCategories: "كل الأصناف", viewAll: "عرض الكل",
    addToCart: "أضف للسلة", orderNow: "اطلب الآن", addedToCart: "تمت الإضافة للسلة",
    myCart: "سلتي", emptyCart: "سلتك فارغة", browseMenu: "تصفح القائمة",
    checkout: "إتمام الطلب", subtotal: "المجموع الجزئي", deliveryFee: "رسوم التوصيل",
    total: "الإجمالي", placeOrder: "تأكيد الطلب",
    myOrders: "طلباتي", noOrders: "لا توجد طلبات بعد", trackOrder: "تتبع الطلب",
    orderDetails: "تفاصيل الطلب", myFavorites: "مفضلتي", noFavorites: "لا توجد مفضلات بعد",
    selectLanguage: "اختر لغتك المفضلة. جميع اللغات الأربعة مدعومة الآن.",
    languageUpdated: "تم تحديث اللغة", restartRequired: "الرجاء إعادة تشغيل التطبيق لتطبيق التغييرات.",
    deleteAccountTitle: "حذف الحساب", deleteAccountMsg: "سيؤدي هذا إلى حذف حسابك وجميع بياناتك نهائياً. لا يمكن التراجع عن هذا الإجراء.",
    deleteAccountConfirm: "نعم، احذف", cancel: "إلغاء", confirm: "تأكيد",
    save: "حفظ", back: "رجوع", loading: "جاري التحميل...",
    searchMenu: "بحث في القائمة", searchPlaceholder: "ابحث عن أطباق، أصناف...",
    today: "اليوم", thisWeek: "هذا الأسبوع", all: "الكل",
    pending: "قيد الانتظار", confirmed: "مؤكد", preparing: "قيد التحضير",
    onTheWay: "في الطريق", delivered: "تم التسليم", cancelled: "ملغي",
    address: "العنوان", notes: "ملاحظات", optional: "اختياري",
    version: "مطاعم سي جال v1.0",
    exploreMenu: "استكشف قائمتنا البحرية وأضف المفضلات",
    limitedOffer: "عرض محدود", featured: "مميزة", clearAll: "حذف الكل",
    orderSummary: "ملخص الطلب", serviceFee: "رسوم الخدمة", taxLabel: "ضريبة (14%)",
    proceedToCheckout: "إتمام الدفع", ourMenu: "قائمتنا",
    signInToSeeOrders: "سجّل دخولك لرؤية طلباتك", signIn: "تسجيل الدخول",
    keepTrack: "تابع طلباتك وعمليات التوصيل",
    applyPromo: "تطبيق كوبون / كود خصم",
    specialInstructions: "تعليمات خاصة (اختياري)...",
    reorder: "إعادة الطلب", track: "تتبع", moreItems: "عنصر آخر",
    paymentPending: "في انتظار الدفع", paymentConfirmed: "تم تأكيد الدفع",
    readyForPickup: "جاهز للاستلام", deliveryFailed: "فشل التوصيل",
    refundPending: "في انتظار الاسترداد", orderPlaced: "تم تقديم الطلب",
    accepted: "مقبول", packed: "تم التعبئة", waitingRider: "في انتظار المندوب",
    riderAssigned: "تم تعيين المندوب", pickedUp: "تم الاستلام",
    nearCustomer: "على وشك الوصول", arrived: "وصل",
    completed: "مكتمل", refunded: "تم الاسترداد",
    // Checkout
    orderType: "نوع الطلب", delivery: "توصيل", pickup: "استلام",
    deliveryAddress: "عنوان التوصيل",
    enterDeliveryAddressPlaceholder: "أدخل عنوان التوصيل...",
    deliveryNotesPlaceholder: "ملاحظات التوصيل (الطابق، معلم...)",
    contactlessDelivery: "توصيل بدون تلامس",
    kitchenRequestsPlaceholder: "أي طلبات خاصة للمطبخ...",
    promoCode: "كوبون الخصم", enterPromoCodePlaceholder: "أدخل كوبون الخصم...", apply: "تطبيق",
    tipForRider: "إكرامية للمندوب", noTip: "بدون إكرامية", paymentMethod: "طريقة الدفع",
    discount: "خصم", tip: "إكرامية",
    // Confirmations
    areYouSureSignOut: "هل أنت متأكد من تسجيل الخروج؟",
    cancelOrderConfirm: "هل أنت متأكد من إلغاء هذا الطلب؟",
    yesCancelOrder: "نعم، ألغِ",
    removeCardConfirm: "هل تريد حذف بطاقة الدفع هذه؟",
    removeCard: "حذف البطاقة",
    deleteAddressConfirm: "هل أنت متأكد من حذف هذا العنوان؟",
    deleteAddress: "حذف العنوان",
    turnOffAllMsg: "سيؤدي هذا إلى تعطيل جميع الإشعارات",
    turnOffAll: "إيقاف الكل", turnOff: "إيقاف",
    // Order detail
    yourRider: "المندوب", orderProgress: "تقدم الطلب", itemsOrdered: "العناصر المطلوبة",
    cancelOrder: "إلغاء الطلب", rate: "تقييم", noteLabel: "ملاحظة:", orderNotFound: "الطلب غير موجود",
    // Status labels
    statusPaymentPendingLabel: "في انتظار الدفع",
    statusPaymentPendingDesc: "في انتظار تأكيد الدفع",
    statusOrderAcceptedLabel: "تم قبول الطلب",
    statusOrderAcceptedDesc: "قبل المطعم طلبك",
    statusBeingPreparedLabel: "قيد التحضير",
    statusBeingPreparedDesc: "المطبخ يعمل على طلبك",
    statusReadyForPickupLabel: "جاهز للاستلام",
    statusReadyForPickupDesc: "طلبك جاهز في انتظار الاستلام",
    statusOnTheWayLabel: "في الطريق",
    statusOnTheWayDesc: "المندوب في طريقه إليك",
    statusAlmostThereLabel: "على وشك الوصول!",
    statusAlmostThereDesc: "المندوب قريب جداً",
    statusDeliveredLabel: "تم التسليم!",
    statusDeliveredDesc: "تم تسليم طلبك. بالعافية!",
    statusCancelledLabel: "ملغي",
    statusCancelledDesc: "تم إلغاء هذا الطلب",
    // Settings
    myAddresses: "عناوين التوصيل", addNewAddress: "إضافة عنوان جديد", setDefault: "تعيين كافتراضي",
    deleteLabel: "حذف", remove: "إزالة", addCard: "إضافة بطاقة",
    savedCards: "البطاقات المحفوظة", cardHolder: "اسم حامل البطاقة", expiryLabel: "تاريخ الانتهاء",
    defaultLabel: "افتراضي", homeAddress: "المنزل", workAddress: "العمل", otherAddress: "أخرى",
    enterPromoCodeLabel: "أدخل كوبون خصم", appliedCodes: "الكوبونات المطبقة",
    availableOffers: "العروض المتاحة", use: "استخدام", appliedLabel: "مطبق",
    errorMsg: "خطأ", addressRequired: "العنوان مطلوب",
    enterDeliveryAddressMsg: "الرجاء إدخال عنوان التوصيل.",
    fullName: "الاسم الكامل", emailAddress: "البريد الإلكتروني", phoneNumber: "رقم الهاتف",
    saveChanges: "حفظ التغييرات", enterYourName: "أدخل اسمك",
    enterYourEmail: "أدخل بريدك الإلكتروني", profileUpdated: "تم تحديث الملف الشخصي بنجاح",
    branch: "الفرع",
    selectTopicError: "الرجاء اختيار موضوع رسالتك",
    messageTooShort: "الرجاء وصف مشكلتك في 20 حرفاً على الأقل",
    messageSent: "تم إرسال رسالتك! سنرد خلال 2–4 ساعات.",
    sendMessage: "إرسال الرسالة", topicLabel: "الموضوع", messageLabel: "الرسالة",
  },
  fr: {
    home: "Accueil", menu: "Menu", cart: "Panier", orders: "Commandes", profile: "Profil",
    account: "COMPTE", preferences: "PRÉFÉRENCES", support: "SUPPORT",
    personalInformation: "Informations personnelles", savedAddresses: "Adresses enregistrées",
    favorites: "Favoris", orderHistory: "Historique des commandes", paymentMethods: "Modes de paiement",
    promoCodes: "Codes promo", darkMode: "Mode sombre", language: "Langue",
    notifications: "Notifications", helpCenter: "Centre d'aide", contactUs: "Nous contacter",
    aboutSeaGull: "À propos de Sea Gull", signOut: "Déconnexion", signInRegister: "Se connecter / S'inscrire",
    deleteAccount: "Supprimer le compte", loyaltyPoints: "Points de fidélité", worth: "Valeur EGP",
    bestSellers: "Meilleures ventes", allCategories: "Toutes les catégories", viewAll: "Voir tout",
    addToCart: "Ajouter au panier", orderNow: "Commander maintenant", addedToCart: "Ajouté au panier",
    myCart: "Mon panier", emptyCart: "Votre panier est vide", browseMenu: "Parcourir le menu",
    checkout: "Passer commande", subtotal: "Sous-total", deliveryFee: "Frais de livraison",
    total: "Total", placeOrder: "Confirmer la commande",
    myOrders: "Mes commandes", noOrders: "Aucune commande pour l'instant", trackOrder: "Suivre la commande",
    orderDetails: "Détails de la commande", myFavorites: "Mes favoris", noFavorites: "Aucun favori pour l'instant",
    selectLanguage: "Sélectionnez votre langue préférée. Les 4 langues sont maintenant disponibles.",
    languageUpdated: "Langue mise à jour", restartRequired: "Veuillez redémarrer l'application pour appliquer les changements.",
    deleteAccountTitle: "Supprimer le compte", deleteAccountMsg: "Cela supprimera définitivement votre compte et toutes vos données. Cette action est irréversible.",
    deleteAccountConfirm: "Oui, supprimer", cancel: "Annuler", confirm: "Confirmer",
    save: "Enregistrer", back: "Retour", loading: "Chargement...",
    searchMenu: "Rechercher dans le menu", searchPlaceholder: "Rechercher des plats, catégories…",
    today: "Aujourd'hui", thisWeek: "Cette semaine", all: "Tout",
    pending: "En attente", confirmed: "Confirmé", preparing: "En préparation",
    onTheWay: "En route", delivered: "Livré", cancelled: "Annulé",
    address: "Adresse", notes: "Notes", optional: "Optionnel",
    version: "Sea Gull Restaurants v1.0",
    exploreMenu: "Explorez notre menu et ajoutez vos favoris",
    limitedOffer: "OFFRE LIMITÉE", featured: "À la une", clearAll: "Tout effacer",
    orderSummary: "Récapitulatif de commande", serviceFee: "Frais de service", taxLabel: "TVA (14%)",
    proceedToCheckout: "Passer à la caisse", ourMenu: "Notre Menu",
    signInToSeeOrders: "Connectez-vous pour voir vos commandes", signIn: "Se connecter",
    keepTrack: "Suivez vos commandes et vos livraisons",
    applyPromo: "Appliquer un coupon / code promo",
    specialInstructions: "Instructions spéciales (optionnel)...",
    reorder: "Recommander", track: "Suivre", moreItems: "autres articles",
    paymentPending: "Paiement en attente", paymentConfirmed: "Paiement confirmé",
    readyForPickup: "Prêt pour le retrait", deliveryFailed: "Échec de livraison",
    refundPending: "Remboursement en attente", orderPlaced: "Commande passée",
    accepted: "Accepté", packed: "Emballé", waitingRider: "En attente du livreur",
    riderAssigned: "Livreur assigné", pickedUp: "Récupéré",
    nearCustomer: "Presque là", arrived: "Arrivé",
    completed: "Terminé", refunded: "Remboursé",
    // Checkout
    orderType: "Type de commande", delivery: "Livraison", pickup: "Retrait",
    deliveryAddress: "Adresse de livraison",
    enterDeliveryAddressPlaceholder: "Entrez votre adresse de livraison...",
    deliveryNotesPlaceholder: "Notes de livraison (étage, repère...)",
    contactlessDelivery: "Livraison sans contact",
    kitchenRequestsPlaceholder: "Demandes spéciales pour la cuisine...",
    promoCode: "Code Promo", enterPromoCodePlaceholder: "Entrez le code promo...", apply: "Appliquer",
    tipForRider: "Pourboire pour le livreur", noTip: "Sans pourboire", paymentMethod: "Mode de paiement",
    discount: "Remise", tip: "Pourboire",
    // Confirmations
    areYouSureSignOut: "Êtes-vous sûr de vouloir vous déconnecter?",
    cancelOrderConfirm: "Êtes-vous sûr de vouloir annuler cette commande?",
    yesCancelOrder: "Oui, annuler",
    removeCardConfirm: "Supprimer cette carte de paiement?",
    removeCard: "Supprimer la carte",
    deleteAddressConfirm: "Êtes-vous sûr de vouloir supprimer cette adresse?",
    deleteAddress: "Supprimer l'adresse",
    turnOffAllMsg: "Cela désactivera toutes les notifications",
    turnOffAll: "Tout désactiver", turnOff: "Désactiver",
    // Order detail
    yourRider: "Votre livreur", orderProgress: "Progression de la commande", itemsOrdered: "Articles commandés",
    cancelOrder: "Annuler la commande", rate: "Évaluer", noteLabel: "Note:", orderNotFound: "Commande introuvable",
    // Status labels
    statusPaymentPendingLabel: "Paiement en attente",
    statusPaymentPendingDesc: "En attente de confirmation de paiement",
    statusOrderAcceptedLabel: "Commande acceptée",
    statusOrderAcceptedDesc: "Le restaurant a accepté votre commande",
    statusBeingPreparedLabel: "En préparation",
    statusBeingPreparedDesc: "La cuisine prépare votre commande",
    statusReadyForPickupLabel: "Prêt pour le retrait",
    statusReadyForPickupDesc: "Votre commande est prête",
    statusOnTheWayLabel: "En route",
    statusOnTheWayDesc: "Votre livreur est en chemin",
    statusAlmostThereLabel: "Presque là!",
    statusAlmostThereDesc: "Votre livreur est très proche",
    statusDeliveredLabel: "Livré!",
    statusDeliveredDesc: "Votre commande a été livrée. Bon appétit!",
    statusCancelledLabel: "Annulé",
    statusCancelledDesc: "Cette commande a été annulée",
    // Settings
    myAddresses: "Mes adresses", addNewAddress: "Ajouter une adresse", setDefault: "Définir par défaut",
    deleteLabel: "Supprimer", remove: "Retirer", addCard: "Ajouter une carte",
    savedCards: "CARTES ENREGISTRÉES", cardHolder: "Titulaire de la carte", expiryLabel: "Expiration",
    defaultLabel: "Par défaut", homeAddress: "Maison", workAddress: "Travail", otherAddress: "Autre",
    enterPromoCodeLabel: "Entrez un code promo", appliedCodes: "CODES APPLIQUÉS",
    availableOffers: "OFFRES DISPONIBLES", use: "Utiliser", appliedLabel: "Appliqué",
    errorMsg: "Erreur", addressRequired: "Adresse requise",
    enterDeliveryAddressMsg: "Veuillez saisir une adresse de livraison.",
    fullName: "Nom complet", emailAddress: "Adresse e-mail", phoneNumber: "Numéro de téléphone",
    saveChanges: "Enregistrer les modifications", enterYourName: "Entrez votre nom",
    enterYourEmail: "Entrez votre e-mail", profileUpdated: "Profil mis à jour avec succès",
    branch: "Succursale",
    selectTopicError: "Veuillez sélectionner un sujet pour votre message",
    messageTooShort: "Veuillez décrire votre problème en au moins 20 caractères",
    messageSent: "Message envoyé ! Nous répondrons dans 2–4 heures.",
    sendMessage: "Envoyer le message", topicLabel: "Sujet", messageLabel: "Message",
  },
  de: {
    home: "Startseite", menu: "Speisekarte", cart: "Warenkorb", orders: "Bestellungen", profile: "Profil",
    account: "KONTO", preferences: "EINSTELLUNGEN", support: "SUPPORT",
    personalInformation: "Persönliche Daten", savedAddresses: "Gespeicherte Adressen",
    favorites: "Favoriten", orderHistory: "Bestellverlauf", paymentMethods: "Zahlungsmethoden",
    promoCodes: "Aktionscodes", darkMode: "Dunkelmodus", language: "Sprache",
    notifications: "Benachrichtigungen", helpCenter: "Hilfecenter", contactUs: "Kontakt",
    aboutSeaGull: "Über Sea Gull", signOut: "Abmelden", signInRegister: "Anmelden / Registrieren",
    deleteAccount: "Konto löschen", loyaltyPoints: "Treuepunkte", worth: "Wert EGP",
    bestSellers: "Bestseller", allCategories: "Alle Kategorien", viewAll: "Alle anzeigen",
    addToCart: "In den Warenkorb", orderNow: "Jetzt bestellen", addedToCart: "Zum Warenkorb hinzugefügt",
    myCart: "Mein Warenkorb", emptyCart: "Ihr Warenkorb ist leer", browseMenu: "Menü durchsuchen",
    checkout: "Zur Kasse", subtotal: "Zwischensumme", deliveryFee: "Liefergebühr",
    total: "Gesamt", placeOrder: "Bestellung aufgeben",
    myOrders: "Meine Bestellungen", noOrders: "Noch keine Bestellungen", trackOrder: "Bestellung verfolgen",
    orderDetails: "Bestelldetails", myFavorites: "Meine Favoriten", noFavorites: "Noch keine Favoriten",
    selectLanguage: "Wählen Sie Ihre bevorzugte Sprache. Alle 4 Sprachen werden jetzt unterstützt.",
    languageUpdated: "Sprache aktualisiert", restartRequired: "Bitte starten Sie die App neu, um Änderungen anzuwenden.",
    deleteAccountTitle: "Konto löschen", deleteAccountMsg: "Dadurch werden Ihr Konto und alle Ihre Daten dauerhaft gelöscht. Diese Aktion kann nicht rückgängig gemacht werden.",
    deleteAccountConfirm: "Ja, löschen", cancel: "Abbrechen", confirm: "Bestätigen",
    save: "Speichern", back: "Zurück", loading: "Laden...",
    searchMenu: "Menü durchsuchen", searchPlaceholder: "Gerichte, Kategorien suchen…",
    today: "Heute", thisWeek: "Diese Woche", all: "Alle",
    pending: "Ausstehend", confirmed: "Bestätigt", preparing: "In Vorbereitung",
    onTheWay: "Unterwegs", delivered: "Geliefert", cancelled: "Storniert",
    address: "Adresse", notes: "Notizen", optional: "Optional",
    version: "Sea Gull Restaurants v1.0",
    exploreMenu: "Entdecken Sie unser Meeresfrüchte-Menü",
    limitedOffer: "SONDERANGEBOT", featured: "Empfohlen", clearAll: "Alle löschen",
    orderSummary: "Bestellübersicht", serviceFee: "Servicegebühr", taxLabel: "Steuer (14%)",
    proceedToCheckout: "Zur Kasse", ourMenu: "Unsere Speisekarte",
    signInToSeeOrders: "Melden Sie sich an, um Ihre Bestellungen zu sehen", signIn: "Anmelden",
    keepTrack: "Verfolgen Sie Ihre Bestellungen und Lieferungen",
    applyPromo: "Gutschein / Promo-Code eingeben",
    specialInstructions: "Besondere Anweisungen (optional)...",
    reorder: "Erneut bestellen", track: "Verfolgen", moreItems: "weitere Artikel",
    paymentPending: "Zahlung ausstehend", paymentConfirmed: "Zahlung bestätigt",
    readyForPickup: "Zur Abholung bereit", deliveryFailed: "Lieferung fehlgeschlagen",
    refundPending: "Erstattung ausstehend", orderPlaced: "Bestellung aufgegeben",
    accepted: "Angenommen", packed: "Verpackt", waitingRider: "Wartet auf Fahrer",
    riderAssigned: "Fahrer zugeteilt", pickedUp: "Abgeholt",
    nearCustomer: "Fast da", arrived: "Angekommen",
    completed: "Abgeschlossen", refunded: "Erstattet",
    // Checkout
    orderType: "Bestellart", delivery: "Lieferung", pickup: "Abholung",
    deliveryAddress: "Lieferadresse",
    enterDeliveryAddressPlaceholder: "Lieferadresse eingeben...",
    deliveryNotesPlaceholder: "Lieferhinweise (Etage, Orientierungspunkt...)",
    contactlessDelivery: "Kontaktlose Lieferung",
    kitchenRequestsPlaceholder: "Besondere Wünsche für die Küche...",
    promoCode: "Aktionscode", enterPromoCodePlaceholder: "Aktionscode eingeben...", apply: "Anwenden",
    tipForRider: "Trinkgeld für Fahrer", noTip: "Kein Trinkgeld", paymentMethod: "Zahlungsmethode",
    discount: "Rabatt", tip: "Trinkgeld",
    // Confirmations
    areYouSureSignOut: "Sind Sie sicher, dass Sie sich abmelden möchten?",
    cancelOrderConfirm: "Sind Sie sicher, dass Sie diese Bestellung stornieren möchten?",
    yesCancelOrder: "Ja, stornieren",
    removeCardConfirm: "Diese Zahlungskarte entfernen?",
    removeCard: "Karte entfernen",
    deleteAddressConfirm: "Sind Sie sicher, dass Sie diese Adresse löschen möchten?",
    deleteAddress: "Adresse löschen",
    turnOffAllMsg: "Dies deaktiviert alle Benachrichtigungen",
    turnOffAll: "Alle deaktivieren", turnOff: "Deaktivieren",
    // Order detail
    yourRider: "Ihr Fahrer", orderProgress: "Bestellfortschritt", itemsOrdered: "Bestellte Artikel",
    cancelOrder: "Bestellung stornieren", rate: "Bewerten", noteLabel: "Hinweis:", orderNotFound: "Bestellung nicht gefunden",
    // Status labels
    statusPaymentPendingLabel: "Zahlung ausstehend",
    statusPaymentPendingDesc: "Warte auf Zahlungsbestätigung",
    statusOrderAcceptedLabel: "Bestellung angenommen",
    statusOrderAcceptedDesc: "Restaurant hat Ihre Bestellung angenommen",
    statusBeingPreparedLabel: "Wird zubereitet",
    statusBeingPreparedDesc: "Die Küche arbeitet an Ihrer Bestellung",
    statusReadyForPickupLabel: "Zur Abholung bereit",
    statusReadyForPickupDesc: "Ihre Bestellung ist fertig",
    statusOnTheWayLabel: "Unterwegs",
    statusOnTheWayDesc: "Ihr Fahrer ist auf dem Weg",
    statusAlmostThereLabel: "Fast da!",
    statusAlmostThereDesc: "Ihr Fahrer ist sehr nah",
    statusDeliveredLabel: "Geliefert!",
    statusDeliveredDesc: "Ihre Bestellung wurde geliefert. Guten Appetit!",
    statusCancelledLabel: "Storniert",
    statusCancelledDesc: "Diese Bestellung wurde storniert",
    // Settings
    myAddresses: "Meine Adressen", addNewAddress: "Neue Adresse hinzufügen", setDefault: "Als Standard setzen",
    deleteLabel: "Löschen", remove: "Entfernen", addCard: "Karte hinzufügen",
    savedCards: "GESPEICHERTE KARTEN", cardHolder: "Karteninhaber", expiryLabel: "Ablaufdatum",
    defaultLabel: "Standard", homeAddress: "Zuhause", workAddress: "Arbeit", otherAddress: "Sonstige",
    enterPromoCodeLabel: "Aktionscode eingeben", appliedCodes: "ANGEWENDETE CODES",
    availableOffers: "VERFÜGBARE ANGEBOTE", use: "Verwenden", appliedLabel: "Angewendet",
    errorMsg: "Fehler", addressRequired: "Adresse erforderlich",
    enterDeliveryAddressMsg: "Bitte geben Sie eine Lieferadresse ein.",
    fullName: "Vollständiger Name", emailAddress: "E-Mail-Adresse", phoneNumber: "Telefonnummer",
    saveChanges: "Änderungen speichern", enterYourName: "Ihren Namen eingeben",
    enterYourEmail: "E-Mail eingeben", profileUpdated: "Profil erfolgreich aktualisiert",
    branch: "Filiale",
    selectTopicError: "Bitte wählen Sie ein Thema für Ihre Nachricht",
    messageTooShort: "Bitte beschreiben Sie Ihr Anliegen in mindestens 20 Zeichen",
    messageSent: "Nachricht gesendet! Wir antworten innerhalb von 2–4 Stunden.",
    sendMessage: "Nachricht senden", topicLabel: "Thema", messageLabel: "Nachricht",
  },
};

interface LanguageContextType {
  lang: LangCode;
  t: Translation;
  isRTL: boolean;
  setLanguage: (code: LangCode) => Promise<void>;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: "en",
  t: translations.en,
  isRTL: false,
  setLanguage: async () => {},
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<LangCode>("en");

  useEffect(() => {
    AsyncStorage.getItem("app_language").then((saved) => {
      if (saved && translations[saved as LangCode]) {
        const code = saved as LangCode;
        setLang(code);
        const shouldBeRTL = code === "ar";
        if (I18nManager.isRTL !== shouldBeRTL) {
          I18nManager.forceRTL(shouldBeRTL);
        }
      }
    });
  }, []);

  const setLanguage = useCallback(async (code: LangCode) => {
    setLang(code);
    await AsyncStorage.setItem("app_language", code);
    const shouldBeRTL = code === "ar";
    if (I18nManager.isRTL !== shouldBeRTL) {
      I18nManager.forceRTL(shouldBeRTL);
    }
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, t: translations[lang], isRTL: lang === "ar", setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
