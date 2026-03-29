// 🏆 FINAL POLISHED VERSION: NAVBAR + ROUTING + TRANSITIONS
// Framework: Next.js (App Router style) + Tailwind + Framer Motion
// Install:
// npm install firebase framer-motion react-draggable react-leaflet leaflet

// ================= FIREBASE =================
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_BUCKET",
  messagingSenderId: "YOUR_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);

// ================= NAVBAR =================
import Link from "next/link";

export function Navbar() {
  return (
    <nav className="fixed top-0 w-full bg-black/60 backdrop-blur-lg text-white flex justify-between px-8 py-4 z-50">
      <h1 className="text-yellow-400 font-bold">Batch 23–25</h1>
      <div className="flex gap-6">
        <Link href="/">Home</Link>
        <Link href="/gallery">Gallery</Link>
        <Link href="/notes">Notes</Link>
        <Link href="/profiles">Profiles</Link>
        <Link href="/map">Map</Link>
      </div>
    </nav>
  );
}

// ================= PAGE TRANSITION WRAPPER =================
import { motion } from "framer-motion";

export function PageWrapper({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="pt-20"
    >
      {children}
    </motion.div>
  );
}

// ================= HOME =================
export function HomePage() {
  return (
    <PageWrapper>
      <div className="h-screen flex flex-col items-center justify-center bg-black text-white">
        <h1 className="text-6xl text-yellow-400">Batch 2023–25</h1>
        <p className="mt-4 text-gray-300">We came as strangers, we leave as memories.</p>
        <Link href="/gallery" className="mt-8 bg-yellow-400 text-black px-6 py-3 rounded-xl">
          Recall Journey
        </Link>
      </div>
    </PageWrapper>
  );
}

// ================= GALLERY =================
import { useState, useEffect } from "react";
import { collection, addDoc, onSnapshot } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

export function GalleryPage() {
  const [images, setImages] = useState([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "images"), snap => {
      setImages(snap.docs.map(d => d.data()));
    });
    return () => unsub();
  }, []);

  const uploadImage = async (e) => {
    const file = e.target.files[0];
    const storageRef = ref(storage, `images/${Date.now()}_${file.name}`);
    await uploadBytes(storageRef, file);
    const url = await getDownloadURL(storageRef);
    await addDoc(collection(db, "images"), { url });
  };

  return (
    <PageWrapper>
      <div className="p-8 bg-black text-white min-h-screen">
        <h1 className="text-4xl text-yellow-400">Gallery</h1>
        <input type="file" onChange={uploadImage} className="mt-4" />

        <div className="grid md:grid-cols-4 gap-4 mt-6">
          {images.map((img, i) => (
            <motion.img key={i} src={img.url} whileHover={{ scale: 1.05 }} className="rounded-xl" />
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}

// ================= NOTES =================
import Draggable from "react-draggable";

export function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState("");

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "notes"), snap => {
      setNotes(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const addNote = async () => {
    await addDoc(collection(db, "notes"), {
      text,
      x: Math.random() * 400,
      y: Math.random() * 300
    });
    setText("");
  };

  return (
    <PageWrapper>
      <div className="bg-black text-white min-h-screen p-6">
        <h1 className="text-4xl text-yellow-400">Sticky Notes</h1>

        <div className="flex gap-4 mt-4">
          <input value={text} onChange={(e) => setText(e.target.value)} className="text-black p-2" />
          <button onClick={addNote} className="bg-yellow-400 px-4 text-black">Add</button>
        </div>

        {notes.map(n => (
          <Draggable key={n.id} defaultPosition={{ x: n.x, y: n.y }}>
            <div className="absolute bg-yellow-200 text-black p-4 rounded shadow-lg cursor-grab">
              {n.text}
            </div>
          </Draggable>
        ))}
      </div>
    </PageWrapper>
  );
}

// ================= PROFILES =================
export function ProfilesPage() {
  const [profiles, setProfiles] = useState([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "profiles"), snap => {
      setProfiles(snap.docs.map(d => d.data()));
    });
    return () => unsub();
  }, []);

  return (
    <PageWrapper>
      <div className="p-8 bg-black text-white min-h-screen">
        <h1 className="text-4xl text-yellow-400">Classmates</h1>

        <div className="grid md:grid-cols-3 gap-6 mt-6">
          {profiles.map((p, i) => (
            <motion.div key={i} whileHover={{ scale: 1.05 }} className="p-6 bg-white/10 backdrop-blur rounded-2xl">
              <img src={p.photo} className="w-24 h-24 rounded-full mx-auto" />
              <h2 className="text-center mt-4">{p.name}</h2>
              <p className="text-center text-gray-300">{p.bio}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </PageWrapper>
  );
}

// ================= MAP =================
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export function MapPage() {
  const [locations, setLocations] = useState([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "locations"), snap => {
      setLocations(snap.docs.map(d => d.data()));
    });
    return () => unsub();
  }, []);

  return (
    <PageWrapper>
      <div className="h-screen">
        <MapContainer center={[20.5937, 78.9629]} zoom={5} className="h-full">
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          {locations.map((loc, i) => (
            <Marker key={i} position={[loc.lat, loc.lng]}>
              <Popup>{loc.name} - {loc.place}</Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </PageWrapper>
  );
}

// 🎉 RESULT: FULLY POLISHED, NAVIGABLE, PREMIUM EXPERIENCE 🚀

