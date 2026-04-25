import { db, collection, addDoc, getDocs, deleteDoc, doc } from './firebase';

const initialProducts = [
  {
    name: "iPhone XR 64GB",
    description: "Performance et style avec un écran Liquid Retina. 1 mois de garantie toujours 🥶. Troque possible ✅",
    price: 200,
    category: "iPhone",
    model: "XR",
    color: "Multiple",
    stock: 10,
    imageUrl: "https://images.unsplash.com/photo-1556655049-285a732f55bb?q=80&w=800&auto=format&fit=crop",
    createdAt: new Date()
  },
  {
    name: "iPhone XR 128GB",
    description: "Plus d'espace pour vos photos et vidéos. 1 mois de garantie toujours 🥶. Troque possible ✅",
    price: 230,
    category: "iPhone",
    model: "XR",
    color: "Multiple",
    stock: 8,
    imageUrl: "https://images.unsplash.com/photo-1556655049-285a732f55bb?q=80&w=800&auto=format&fit=crop",
    createdAt: new Date()
  },
  {
    name: "iPhone 11 64GB",
    description: "Double appareil photo et puce A13 Bionic. 1 mois de garantie toujours 🥶. Troque possible ✅",
    price: 254,
    category: "iPhone",
    model: "11",
    color: "Multiple",
    stock: 12,
    imageUrl: "https://images.unsplash.com/photo-1591337676887-a217a6970bc8?q=80&w=800&auto=format&fit=crop",
    createdAt: new Date()
  },
  {
    name: "iPhone 11 128GB",
    description: "L'iPhone 11 avec stockage étendu. 1 mois de garantie toujours 🥶. Troque possible ✅",
    price: 260,
    category: "iPhone",
    model: "11",
    color: "Multiple",
    stock: 10,
    imageUrl: "https://images.unsplash.com/photo-1574755393849-6239382969d4?q=80&w=800&auto=format&fit=crop",
    createdAt: new Date()
  },
  {
    name: "iPhone 11 Pro 256GB",
    description: "Triple appareil photo et écran Super Retina XDR. 1 mois de garantie toujours 🥶. Troque possible ✅",
    price: 310,
    category: "iPhone",
    model: "11 Pro",
    color: "Vert Nuit",
    stock: 5,
    imageUrl: "https://images.unsplash.com/photo-1512054849369-a91fb4007a78?q=80&w=800&auto=format&fit=crop",
    createdAt: new Date()
  },
  {
    name: "iPhone 11 Pro Max 256GB",
    description: "Le plus grand écran de la gamme 11 Pro. 1 mois de garantie toujours 🥶. Troque possible ✅",
    price: 390,
    category: "iPhone",
    model: "11 Pro Max",
    color: "Multiple",
    stock: 4,
    imageUrl: "https://images.unsplash.com/photo-1509741102003-ca64bfe5f069?q=80&w=800&auto=format&fit=crop",
    createdAt: new Date()
  },
  {
    name: "iPhone 12 Pro 256GB",
    description: "Design bords plats et 5G. 1 mois de garantie toujours 🥶. Troque possible ✅",
    price: 410,
    category: "iPhone",
    model: "12 Pro",
    color: "Bleu Pacifique",
    stock: 6,
    imageUrl: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?q=80&w=800&auto=format&fit=crop",
    createdAt: new Date()
  },
  {
    name: "iPhone 12 Pro Max 256GB",
    description: "Le summum de la gamme 12 avec un écran géant. 1 mois de garantie toujours 🥶. Troque possible ✅",
    price: 540,
    category: "iPhone",
    model: "12 Pro Max",
    color: "Multiple",
    stock: 3,
    imageUrl: "https://images.unsplash.com/photo-1611791485932-5121c092f6f4?q=80&w=800&auto=format&fit=crop",
    createdAt: new Date()
  },
  {
    name: "iPhone 13 128GB",
    description: "Puce A15 Bionic et autonomie améliorée. 1 mois de garantie toujours 🥶. Troque possible ✅",
    price: 410,
    category: "iPhone",
    model: "13",
    color: "Bleu",
    stock: 15,
    imageUrl: "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?q=80&w=800&auto=format&fit=crop",
    createdAt: new Date()
  },
  {
    name: "iPhone 13 Pro 256GB",
    description: "Écran ProMotion 120Hz et mode Cinématique. 1 mois de garantie toujours 🥶. Troque possible ✅",
    price: 530,
    category: "iPhone",
    model: "13 Pro",
    color: "Bleu Sierra",
    stock: 7,
    imageUrl: "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?q=80&w=800&auto=format&fit=crop",
    createdAt: new Date()
  },
  {
    name: "iPhone 13 Pro Max 256GB",
    description: "La meilleure autonomie jamais vue sur iPhone. 1 mois de garantie toujours 🥶. Troque possible ✅",
    price: 600,
    category: "iPhone",
    model: "13 Pro Max",
    color: "Multiple",
    stock: 5,
    imageUrl: "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?q=80&w=800&auto=format&fit=crop",
    createdAt: new Date()
  },
  {
    name: "MacBook Pro M2",
    description: "Performance Pro pour les créatifs. Puce M2 révolutionnaire.",
    price: 1299,
    category: "MacBook",
    model: "Pro M2",
    color: "Gris Sidéral",
    stock: 3,
    imageUrl: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=800&auto=format&fit=crop",
    createdAt: new Date()
  },
  {
    name: "AirPods Pro (2nd Gen)",
    description: "Réduction active du bruit et Transparence adaptative.",
    price: 249,
    category: "Accessory",
    model: "Pro 2",
    color: "Blanc",
    stock: 20,
    imageUrl: "https://images.unsplash.com/photo-1588423770119-bc78b30a109a?q=80&w=800&auto=format&fit=crop",
    createdAt: new Date()
  },
  {
    name: "Apple Watch Series 9",
    description: "Le compagnon ultime pour une vie saine.",
    price: 399,
    category: "Watch",
    model: "Series 9",
    color: "Minuit",
    stock: 10,
    imageUrl: "https://images.unsplash.com/photo-1544117518-30df578096a4?q=80&w=800&auto=format&fit=crop",
    createdAt: new Date()
  },
  {
    name: "Chargeur Type-C 20W",
    description: "Chargeur rapide authentique pour iPhone.",
    price: 8,
    category: "Accessory",
    model: "20W",
    color: "Blanc",
    stock: 100,
    imageUrl: "https://images.unsplash.com/photo-1619130777174-88544d6735c3?q=80&w=800&auto=format&fit=crop",
    createdAt: new Date()
  }
];

export const seedProducts = async (force = false) => {
  const productsSnap = await getDocs(collection(db, 'products'));
  if (productsSnap.empty || force) {
    console.log("Seeding products...");
    
    if (force && !productsSnap.empty) {
      console.log("Clearing existing products...");
      const deletePromises = productsSnap.docs.map(d => deleteDoc(doc(db, 'products', d.id)));
      await Promise.all(deletePromises);
    }
    
    for (const product of initialProducts) {
      await addDoc(collection(db, 'products'), product);
    }
    console.log("Seeding complete!");
  }
};
