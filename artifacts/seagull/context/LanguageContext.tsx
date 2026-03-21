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
