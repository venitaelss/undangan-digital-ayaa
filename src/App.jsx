import { useEffect, useRef, useState } from "react";

const TARGET_DATE = new Date("2026-06-16T16:00:00+07:00").getTime();
const MAPS_URL = "https://maps.app.goo.gl/gqhLiuHR3qkqUCDz5";
const GOOGLE_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbzbMhHkn4UdmOidErYxr4jDIk-qKur7Uaz_82uEp2og_GvWbTh3Jfs1YtOwKa9CC8aj/exec";
const MUSIC_SRC = "/assets/monokrom-birthday.mp3";

const GALLERY_MOMENTS = [
  {
    code: "01",
    label: "GLOW",
    caption: "Bersinar di setiap langkah dan cerita baru.",
    src: "/assets/e1.jpg",
    imageLeft: true,
  },
  {
    code: "02",
    label: "MOMENTS",
    caption: "Potongan waktu hangat yang selalu bikin tersenyum.",
    src: "/assets/e2.jpg",
    imageLeft: false,
  },
  {
    code: "03",
    label: "CHEERS",
    caption: "Untuk tawa, doa, dan perayaan malam ini.",
    src: "/assets/e3.jpg",
    imageLeft: true,
  },
];

const BURST_RAYS = [
  { angle: 0, dist: 34 },
  { angle: 45, dist: 38 },
  { angle: 90, dist: 32 },
  { angle: 135, dist: 38 },
  { angle: 180, dist: 34 },
  { angle: 225, dist: 38 },
  { angle: 270, dist: 32 },
  { angle: 315, dist: 38 },
];

function getCountdown() {
  const now = Date.now();
  const diff = Math.max(0, TARGET_DATE - now);

  return {
    isPassed: now >= TARGET_DATE,
    hari: String(Math.floor(diff / (1000 * 60 * 60 * 24))).padStart(2, "0"),
    jam: String(Math.floor((diff / (1000 * 60 * 60)) % 24)).padStart(2, "0"),
    menit: String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, "0"),
    detik: String(Math.floor((diff / 1000) % 60)).padStart(2, "0"),
  };
}

function HairlineDivider({ color = "#EFE3CE", width = 44, margin = "10px auto" }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        margin,
      }}
    >
      <span
        style={{
          width,
          height: 1,
          background: color,
          opacity: 0.45,
          display: "inline-block",
        }}
      />
      <span
        style={{
          width: 5,
          height: 5,
          transform: "rotate(45deg)",
          background: color,
          opacity: 0.85,
          display: "inline-block",
        }}
      />
      <span
        style={{
          width,
          height: 1,
          background: color,
          opacity: 0.45,
          display: "inline-block",
        }}
      />
    </div>
  );
}

function RevealOnScroll({ children, delay = 0, fromX = 0, fromY = 32, style = {} }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        filter: visible ? "blur(0px)" : "blur(6px)",
        transform: visible
          ? "perspective(900px) translate3d(0px, 0px, 0) rotateX(0deg) scale(1)"
          : `perspective(900px) translate3d(${fromX}px, ${fromY}px, 0) rotateX(7deg) scale(0.95)`,
        transition: `opacity 850ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform 850ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, filter 850ms ease ${delay}ms`,
        willChange: "opacity, transform, filter",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export default function App() {
  const [terbuka, setTerbuka] = useState(false);
  const [menutupCover, setMenutupCover] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [bursts, setBursts] = useState([]);
  const [countdown, setCountdown] = useState(getCountdown);
  const [fotoAktif, setFotoAktif] = useState(null);
  const [pitaTersedia, setPitaTersedia] = useState(true);
  const [pitaProfilTersedia, setPitaProfilTersedia] = useState(true);

  const audioRef = useRef(null);
  const [sedangDiputar, setSedangDiputar] = useState(false);

  const [nama, setNama] = useState("");
  const [kehadiran, setKehadiran] = useState("Ya");
  const [ucapan, setUcapan] = useState("");
  const [statusKirim, setStatusKirim] = useState("idle");
  const [daftarUcapan, setDaftarUcapan] = useState([]);

  useEffect(() => {
    document.body.style.overflowY = terbuka ? "auto" : "hidden";
    return () => {
      document.body.style.overflowY = "auto";
    };
  }, [terbuka]);

  useEffect(() => {
    const handleScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getCountdown());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const spawnBurst = (clientX, clientY) => {
    const id = `${Date.now()}-${Math.random()}`;
    setBursts((prev) => [...prev, { id, x: clientX, y: clientY }]);
    setTimeout(() => {
      setBursts((prev) => prev.filter((item) => item.id !== id));
    }, 700);
  };

  const handleCoverMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width - 0.5;
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -relY * 12, y: relX * 12 });
  };

  const resetCoverTilt = () => setTilt({ x: 0, y: 0 });

  const putarMusik = async () => {
    if (!audioRef.current) return;
    try {
      await audioRef.current.play();
      setSedangDiputar(true);
    } catch (err) {
      console.warn("Audio belum bisa diputar otomatis:", err);
    }
  };

  const toggleMusik = (e) => {
    spawnBurst(e.clientX, e.clientY);
    if (!audioRef.current) return;
    if (sedangDiputar) {
      audioRef.current.pause();
      setSedangDiputar(false);
    } else {
      putarMusik();
    }
  };

  const handleBukaUndangan = (e) => {
    spawnBurst(e.clientX, e.clientY);
    setMenutupCover(true);
    putarMusik();
    setTimeout(() => {
      setTerbuka(true);
      setMenutupCover(false);
      window.scrollTo({ top: 0, behavior: "instant" });
    }, 820);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nama.trim()) return;

    setStatusKirim("loading");

    const payload = {
      nama: nama.trim(),
      kehadiran,
      ucapan: ucapan.trim(),
      waktu: new Date().toISOString(),
    };

    try {
      if (GOOGLE_SCRIPT_URL && !GOOGLE_SCRIPT_URL.startsWith("MASUKKAN_")) {
        await fetch(GOOGLE_SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      setDaftarUcapan((prev) => [payload, ...prev]);
      setStatusKirim("success");
      setNama("");
      setUcapan("");
    } catch (err) {
      console.error("Gagal mengirim ke Google Sheets:", err);
      setStatusKirim("error");
    }
  };

  const sectionStyle = {
    width: 390,
    minHeight: 740,
    position: "relative",
    background: "#071629",
    overflow: "visible",
    flexShrink: 0,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "44px 26px",
    boxSizing: "border-box",
  };

  return (
    <div
      style={{
        minHeight: "100dvh",
        background: "#040d18",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily: "'Cormorant Garamond', Georgia, serif",
        position: "relative",
      }}
    >
      <style>{`
        @keyframes burstRay {
          0% {
            transform: translate(-50%, -50%) rotate(var(--angle)) translateY(0px) scale(1);
            opacity: 1;
          }
          100% {
            transform: translate(-50%, -50%) rotate(var(--angle)) translateY(calc(var(--dist) * -1)) scale(0.2);
            opacity: 0;
          }
        }

        @keyframes haloBreathe {
          0%, 100% {
            transform: translate(-50%, -50%) scale(0.95);
            opacity: 0.35;
          }
          50% {
            transform: translate(-50%, -50%) scale(1.14);
            opacity: 0.7;
          }
        }

        @keyframes liveFloat {
          0%, 100% {
            transform: translateY(0px) rotate(-3.5deg) scale(1);
          }
          50% {
            transform: translateY(-14px) rotate(3.5deg) scale(1.04);
          }
        }

        @keyframes liveRibbon {
          0%, 100% {
            transform: translateX(-50%) translateY(0px) rotate(-3.5deg);
          }
          50% {
            transform: translateX(-50%) translateY(-12px) rotate(3.5deg);
          }
        }

        @keyframes lightSweep {
          0% {
            transform: translateX(-150%) skewX(-24deg);
            opacity: 0;
          }
          25% {
            opacity: 0.55;
          }
          55% {
            opacity: 0.55;
          }
          100% {
            transform: translateX(250%) skewX(-24deg);
            opacity: 0;
          }
        }

        @keyframes activePulse {
          0%, 100% {
            transform: translateX(-50%) scale(1);
            box-shadow: 0 0 0 0 rgba(239, 227, 206, 0.65);
          }
          50% {
            transform: translateX(-50%) scale(1.12);
            box-shadow: 0 0 0 16px rgba(239, 227, 206, 0);
          }
        }

        @keyframes tickBounce {
          0% {
            transform: translateY(-7px) scale(1.2);
          }
          100% {
            transform: translateY(0px) scale(1);
          }
        }

        @keyframes cardEnter {
          from {
            opacity: 0;
            filter: blur(5px);
            transform: translateY(24px) scale(0.94);
          }
          to {
            opacity: 1;
            filter: blur(0px);
            transform: translateY(0px) scale(1);
          }
        }

        .anim-float {
          animation: liveFloat 3.4s ease-in-out infinite;
        }

        .anim-ribbon {
          animation: liveRibbon 3s ease-in-out infinite;
        }

        .anim-halo {
          animation: haloBreathe 4.2s ease-in-out infinite;
        }

        .anim-sweep::after {
          content: "";
          position: absolute;
          top: -20%;
          left: 0;
          width: 48%;
          height: 140%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(255, 255, 255, 0.4),
            transparent
          );
          animation: lightSweep 4s ease-in-out infinite;
          pointer-events: none;
        }

        .anim-music-active {
          animation: activePulse 1.4s ease-in-out infinite;
        }

        .anim-tick {
          animation: tickBounce 420ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .anim-modal {
          animation: cardEnter 320ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .gallery-card {
          position: relative;
          overflow: hidden;
          transition: transform 340ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 340ms ease;
        }

        .gallery-card img {
          transition: transform 480ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .gallery-card:hover {
          transform: translateY(-8px) scale(1.025);
          box-shadow: 0 20px 38px rgba(0, 0, 0, 0.52);
        }

        .gallery-card:hover img {
          transform: scale(1.13) rotate(2.2deg);
        }

        .gallery-card:active {
          transform: scale(0.975);
        }

        .action-btn {
          transition: transform 220ms ease, background 220ms ease, color 220ms ease, box-shadow 220ms ease;
        }

        .action-btn:hover {
          transform: translateY(-2px) scale(1.05);
          box-shadow: 0 8px 20px rgba(239, 227, 206, 0.28);
        }

        .action-btn:active {
          transform: scale(0.95);
        }
      `}</style>

      <audio ref={audioRef} src={MUSIC_SRC} loop preload="auto" />

      {/* Percikan Cahaya Saat Klik/Tap */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 80,
        }}
      >
        {bursts.map((b) =>
          BURST_RAYS.map((ray, i) => (
            <span
              key={`${b.id}-${i}`}
              style={{
                position: "fixed",
                left: b.x,
                top: b.y,
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "#EFE3CE",
                boxShadow: "0 0 10px #fff8eb",
                "--angle": `${ray.angle}deg`,
                "--dist": `${ray.dist}px`,
                animation: "burstRay 650ms cubic-bezier(0.16, 1, 0.3, 1) forwards",
              }}
            />
          ))
        )}
      </div>

      {/* Progress Bar Cahaya di Atas Layar */}
      {terbuka && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: 3,
            zIndex: 45,
            background: "rgba(239, 227, 206, 0.12)",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${scrollProgress}%`,
              background: "linear-gradient(90deg, #c9a96e, #EFE3CE, #ffffff)",
              boxShadow: "0 0 10px rgba(239, 227, 206, 0.85)",
              transition: "width 120ms ease-out",
            }}
          />
        </div>
      )}

      {/* 1. COVER (SPLIT CURTAIN & 3D TILT) */}
      {!terbuka && (
        <section
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 50,
            background: "transparent",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            pointerEvents: menutupCover ? "none" : "auto",
          }}
        >
          {/* Tirai Pembuka Kiri */}
          <div
            style={{
              position: "fixed",
              top: 0,
              bottom: 0,
              left: 0,
              width: "50%",
              background: "#040d18",
              zIndex: 48,
              transform: menutupCover ? "translateX(-100%)" : "translateX(0%)",
              transition: "transform 780ms cubic-bezier(0.7, 0, 0.3, 1)",
            }}
          />

          {/* Tirai Pembuka Kanan */}
          <div
            style={{
              position: "fixed",
              top: 0,
              bottom: 0,
              right: 0,
              width: "50%",
              background: "#040d18",
              zIndex: 48,
              transform: menutupCover ? "translateX(100%)" : "translateX(0%)",
              transition: "transform 780ms cubic-bezier(0.7, 0, 0.3, 1)",
            }}
          />

          <div
            onMouseMove={handleCoverMove}
            onMouseLeave={resetCoverTilt}
            style={{
              width: 390,
              height: 844,
              maxWidth: "100vw",
              maxHeight: "100dvh",
              position: "relative",
              background: "#071629",
              overflow: "hidden",
              perspective: 1100,
              zIndex: 52,
              opacity: menutupCover ? 0 : 1,
              transition: "opacity 420ms ease 180ms",
            }}
          >
            {/* Ambient Halo Glow di Belakang Kartu */}
            <div
              className="anim-halo"
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: 360,
                height: 520,
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(239, 227, 206, 0.38) 0%, rgba(239, 227, 206, 0) 70%)",
                pointerEvents: "none",
              }}
            />

            {/* Wrapper 3D Tilt & Open Zoom */}
            <div
              style={{
                width: "100%",
                height: "100%",
                position: "relative",
                transformStyle: "preserve-3d",
                transform: menutupCover
                  ? "scale(1.22) translateY(-24px)"
                  : `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                transition: menutupCover
                  ? "transform 750ms cubic-bezier(0.22, 1, 0.36, 1)"
                  : "transform 180ms ease-out",
              }}
            >
              {/* Kartu utama cover */}
              <div
                className="anim-sweep"
                style={{
                  width: 339,
                  height: 496,
                  left: 25,
                  top: 176,
                  position: "absolute",
                  background: "#EFE3CE",
                  borderRadius: 20,
                  border: "1px solid #EFE3CE",
                  boxShadow: "0 24px 60px rgba(0, 0, 0, 0.55)",
                  overflow: "hidden",
                  animation: "cardEnter 700ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              />

              {/* Bingkai dalam tipis cover */}
              <div
                style={{
                  width: 311,
                  height: 468,
                  left: 39,
                  top: 190,
                  position: "absolute",
                  borderRadius: 16,
                  border: "1px solid rgba(7, 22, 41, 0.25)",
                  pointerEvents: "none",
                  zIndex: 2,
                }}
              />

              {/* Pita a1.png di bagian atas kartu cover */}
              {pitaTersedia && (
                <img
                  src="/assets/a1.png"
                  alt="Pita dekorasi"
                  onError={() => setPitaTersedia(false)}
                  className="anim-ribbon"
                  style={{
                    width: 455,
                    height: "auto",
                    left: "50%",
                    top: 154,
                    position: "absolute",
                    objectFit: "contain",
                    pointerEvents: "none",
                    zIndex: 3,
                  }}
                />
              )}

              {/* Blok teks & tombol Tap to Open */}
              <div
                style={{
                  width: 280,
                  left: "50%",
                  top: 344,
                  transform: "translateX(-50%)",
                  position: "absolute",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  zIndex: 4,
                }}
              >
                <div
                  style={{
                    color: "#071629",
                    fontSize: 10,
                    fontWeight: 600,
                    letterSpacing: 1.5,
                    marginBottom: 6,
                  }}
                >
                  YOU’RE INVITED TO
                </div>
                <div
                  style={{
                    color: "#071629",
                    fontSize: 44,
                    fontFamily: "'Pinyon Script', cursive",
                    fontWeight: 400,
                    lineHeight: "44px",
                    letterSpacing: 0.6,
                    marginBottom: 4,
                  }}
                >
                  My
                  <br />
                  Birthday
                </div>
                <HairlineDivider color="#071629" width={28} margin="8px auto" />
                <div
                  style={{
                    color: "#071629",
                    fontSize: 11.5,
                    fontWeight: 400,
                    lineHeight: 1.35,
                    letterSpacing: 0.5,
                    marginBottom: 14,
                  }}
                >
                  Let&apos;s celebrate together!
                </div>
                <button
                  type="button"
                  onClick={handleBukaUndangan}
                  className="action-btn"
                  style={{
                    minWidth: 74,
                    height: 22,
                    padding: "0 12px",
                    background: "#071629",
                    borderRadius: 999,
                    border: "1px solid #071629",
                    color: "#EFE3CE",
                    fontSize: 8.5,
                    fontWeight: 500,
                    letterSpacing: 0.9,
                    cursor: "pointer",
                  }}
                >
                  Tap to Open
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* KONTEN UTAMA (Menyatu tanpa sekat) */}
      <main
        style={{
          width: 390,
          background: "#071629",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 0,
          padding: "16px 0 92px",
          position: "relative",
          zIndex: 2,
        }}
      >
        {/* 2. PROFIL AYA */}
        <section style={sectionStyle}>
          {/* Ambient Halo Glow */}
          <div
            className="anim-halo"
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: 340,
              height: 400,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(239, 227, 206, 0.25) 0%, rgba(239, 227, 206, 0) 70%)",
              pointerEvents: "none",
            }}
          />

          <RevealOnScroll fromY={36} style={{ width: 339, position: "relative" }}>
            <div
              className="anim-sweep"
              style={{
                width: 339,
                height: 410,
                background: "#EFE3CE",
                borderRadius: 20,
                border: "1px solid #EFE3CE",
                boxShadow: "0 20px 50px rgba(0, 0, 0, 0.45)",
                overflow: "hidden",
                position: "relative",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: 299,
                  height: 368,
                  borderRadius: 20,
                  border: "1px solid #071629",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  padding: "0 24px",
                  boxSizing: "border-box",
                  zIndex: 2,
                }}
              >
                <RevealOnScroll delay={100} fromY={18}>
                  <div
                    style={{
                      color: "#071629",
                      fontSize: 9.5,
                      fontWeight: 500,
                      letterSpacing: 1.5,
                      marginBottom: 6,
                    }}
                  >
                    PERAYAAN ULANG TAHUN
                  </div>
                </RevealOnScroll>

                <RevealOnScroll delay={200} fromY={22}>
                  <div
                    style={{
                      color: "#071629",
                      fontSize: 42,
                      fontFamily: "'Pinyon Script', cursive",
                      fontWeight: 400,
                      lineHeight: "44px",
                      letterSpacing: 0.8,
                      marginBottom: 6,
                    }}
                  >
                    Aya
                  </div>
                </RevealOnScroll>

                <RevealOnScroll delay={300} fromY={14}>
                  <HairlineDivider color="#071629" width={26} margin="6px auto 10px" />
                </RevealOnScroll>

                <RevealOnScroll delay={400} fromY={18}>
                  <div
                    style={{
                      color: "#071629",
                      fontSize: 12,
                      fontWeight: 400,
                      lineHeight: 1.4,
                      letterSpacing: 0.4,
                    }}
                  >
                    Sebuah malam hangat untuk merayakan kebersamaan.
                  </div>
                </RevealOnScroll>
              </div>
            </div>

            {/* Pita b1.png di bagian atas bingkai */}
            {pitaProfilTersedia && (
              <img
                src="/assets/b1.png"
                alt="Pita profil"
                onError={() => setPitaProfilTersedia(false)}
                className="anim-ribbon"
                style={{
                  width: 140,
                  height: "auto",
                  left: "50%",
                  top: -12,
                  position: "absolute",
                  objectFit: "contain",
                  pointerEvents: "none",
                  zIndex: 3,
                }}
              />
            )}
          </RevealOnScroll>
        </section>

        {/* 3. DETAIL ACARA */}
        <section style={sectionStyle}>
          <RevealOnScroll fromY={36} style={{ display: "flex" }}>
            <div
              style={{
                width: 337,
                height: 648,
                background: "#EFE3CE",
                borderRadius: 30,
                border: "1px solid #EFE3CE",
                boxShadow: "0 20px 55px rgba(0, 0, 0, 0.5)",
                padding: 1.5,
                boxSizing: "border-box",
                display: "flex",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  flex: 1,
                  background: "#071629",
                  borderRadius: 28.5,
                  padding: "42px 26px 32px",
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  color: "#EFE3CE",
                }}
              >
                <RevealOnScroll delay={120} fromY={20}>
                  <div style={{ textAlign: "center", marginTop: 10 }}>
                    <div
                      style={{
                        fontSize: 22,
                        fontFamily: "'Pinyon Script', cursive",
                        fontWeight: 400,
                        lineHeight: 1.05,
                        letterSpacing: 0.6,
                        marginBottom: 0,
                      }}
                    >
                      Detail
                    </div>
                    <div
                      style={{
                        fontSize: 30,
                        fontStyle: "italic",
                        fontWeight: 400,
                        lineHeight: 1.15,
                        letterSpacing: 3.2,
                      }}
                    >
                      ACARA
                    </div>
                    <HairlineDivider color="#EFE3CE" width={30} margin="8px auto 0" />
                  </div>
                </RevealOnScroll>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 16,
                    width: "fit-content",
                    margin: "8px auto 0",
                  }}
                >
                  {[
                    {
                      num: "1",
                      title: "Tanggal",
                      value: <span>Selasa, 16 Juni 2026</span>,
                    },
                    {
                      num: "2",
                      title: "Waktu",
                      value: <span>16.00 WIB – Selesai</span>,
                    },
                    {
                      num: "3",
                      title: "Lokasi",
                      value: (
                        <a
                          href={MAPS_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            color: "#EFE3CE",
                            opacity: 0.9,
                            fontWeight: 400,
                            textDecoration: "underline",
                            textDecorationThickness: "1px",
                            textUnderlineOffset: 3,
                          }}
                        >
                          Buka Google Maps
                        </a>
                      ),
                    },
                  ].map((item, idx) => (
                    <RevealOnScroll key={item.num} delay={200 + idx * 110} fromX={-24} fromY={10}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 16,
                        }}
                      >
                        <div
                          style={{
                            width: 42,
                            height: 42,
                            flexShrink: 0,
                            background: "#EFE3CE",
                            borderRadius: 10,
                            color: "#071629",
                            fontSize: 25,
                            fontWeight: 400,
                            lineHeight: 1,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            boxShadow: "0 4px 12px rgba(239, 227, 206, 0.25)",
                          }}
                        >
                          {item.num}
                        </div>
                        <div
                          style={{
                            textAlign: "left",
                            color: "#EFE3CE",
                            fontSize: 14.5,
                            lineHeight: 1.3,
                            letterSpacing: 0.4,
                          }}
                        >
                          <div style={{ fontWeight: 700 }}>{item.title}</div>
                          <div style={{ fontWeight: 400 }}>{item.value}</div>
                        </div>
                      </div>
                    </RevealOnScroll>
                  ))}
                </div>

                <img
                  src="/assets/c1.png"
                  alt="Detail Acara"
                  className="anim-float"
                  style={{
                    width: 244,
                    height: 220,
                    objectFit: "cover",
                    borderRadius: 16,
                  }}
                />
              </div>
            </div>
          </RevealOnScroll>
        </section>

        {/* 4. COUNTDOWN MENUJU HARI SPESIAL */}
        <section style={sectionStyle}>
          <RevealOnScroll fromY={36} style={{ display: "flex" }}>
            <div
              style={{
                width: 337,
                height: 648,
                background: "#EFE3CE",
                borderRadius: 30,
                border: "1px solid #EFE3CE",
                boxShadow: "0 20px 55px rgba(0, 0, 0, 0.5)",
                padding: 1.5,
                boxSizing: "border-box",
                display: "flex",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  flex: 1,
                  background: "#071629",
                  borderRadius: 28.5,
                  padding: "46px 20px 30px",
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "space-between",
                  color: "#EFE3CE",
                }}
              >
                <div style={{ textAlign: "center", marginTop: 10 }}>
                  <div
                    style={{
                      fontSize: 20,
                      fontStyle: "italic",
                      fontWeight: 400,
                      lineHeight: "26px",
                      letterSpacing: 2.2,
                    }}
                  >
                    Menuju
                  </div>
                  <div
                    style={{
                      fontSize: 38,
                      fontFamily: "'Pinyon Script', cursive",
                      fontWeight: 400,
                      lineHeight: "42px",
                      letterSpacing: 0.8,
                    }}
                  >
                    Hari Spesial
                  </div>
                  <HairlineDivider color="#EFE3CE" width={28} margin="8px auto 0" />
                </div>

                {/* Kotak Hari / Jam / Menit / Detik */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 10,
                    margin: "4px 0",
                  }}
                >
                  {[
                    { label: "Hari", value: countdown.hari },
                    { label: "Jam", value: countdown.jam },
                    { label: "Menit", value: countdown.menit },
                    { label: "Detik", value: countdown.detik },
                  ].map((box) => (
                    <div
                      key={box.label}
                      style={{
                        width: 52,
                        height: 60,
                        borderRadius: 10,
                        outline: "1px solid #EFE3CE",
                        outlineOffset: "-1px",
                        background: "rgba(239, 227, 206, 0.04)",
                        boxShadow: "0 6px 18px rgba(0, 0, 0, 0.3)",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#EFE3CE",
                      }}
                    >
                      <div
                        key={box.value}
                        className={box.label === "Detik" ? "anim-tick" : ""}
                        style={{
                          fontSize: 25,
                          fontWeight: 300,
                          lineHeight: "27px",
                          letterSpacing: 0.8,
                        }}
                      >
                        {box.value}
                      </div>
                      <div
                        style={{
                          fontSize: 10.5,
                          fontWeight: 300,
                          letterSpacing: 0.6,
                        }}
                      >
                        {box.label}
                      </div>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    width: 240,
                    textAlign: "center",
                    color: "#EFE3CE",
                    fontSize: 13.5,
                    fontStyle: "italic",
                    fontWeight: 300,
                    lineHeight: 1.45,
                    letterSpacing: 0.6,
                    opacity: 0.88,
                  }}
                >
                  Menghitung hari menuju malam penuh cerita.
                </div>

                <img
                  src="/assets/d1.png"
                  alt="Hari Spesial"
                  className="anim-float"
                  style={{
                    width: 219,
                    height: 200,
                    objectFit: "cover",
                    borderRadius: 16,
                  }}
                />
              </div>
            </div>
          </RevealOnScroll>
        </section>

        {/* 5. GALLERY MOMEN */}
        <section style={{ ...sectionStyle, gap: 20 }}>
          <RevealOnScroll fromY={24}>
            <div style={{ textAlign: "center", color: "#EFE3CE" }}>
              <div
                style={{
                  fontFamily: "'Pinyon Script', cursive",
                  fontSize: 30,
                  lineHeight: 1.1,
                  letterSpacing: 0.6,
                }}
              >
                Gallery
              </div>
              <div
                style={{
                  fontSize: 21,
                  letterSpacing: 5.5,
                  fontWeight: 300,
                  lineHeight: 1.25,
                }}
              >
                MOMEN
              </div>
              <HairlineDivider color="#EFE3CE" width={28} margin="8px auto 0" />
            </div>
          </RevealOnScroll>

          <div style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%" }}>
            {GALLERY_MOMENTS.map((item, idx) => (
              <RevealOnScroll
                key={item.label}
                delay={idx * 140}
                fromX={item.imageLeft ? -32 : 32}
                fromY={18}
              >
                <div
                  onClick={(e) => {
                    spawnBurst(e.clientX, e.clientY);
                    setFotoAktif(item);
                  }}
                  className="gallery-card anim-sweep"
                  style={{
                    background: "#EFE3CE",
                    borderRadius: 20,
                    padding: 14,
                    display: "flex",
                    flexDirection: item.imageLeft ? "row" : "row-reverse",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 16,
                    cursor: "pointer",
                  }}
                >
                  <div style={{ overflow: "hidden", borderRadius: 14, width: 112, height: 152 }}>
                    <img
                      src={item.src}
                      alt={item.label}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  </div>
                  <div
                    style={{
                      flex: 1,
                      textAlign: "center",
                      color: "#071629",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 10,
                        letterSpacing: 3,
                        opacity: 0.65,
                        marginBottom: 4,
                      }}
                    >
                      {item.code}
                    </div>
                    <div
                      style={{
                        fontStyle: "italic",
                        fontSize: 15.5,
                        letterSpacing: 4.5,
                        marginBottom: 6,
                      }}
                    >
                      {item.label}
                    </div>
                    <HairlineDivider color="#071629" width={18} margin="6px auto" />
                    <div
                      style={{
                        fontSize: 11,
                        fontStyle: "italic",
                        opacity: 0.8,
                      }}
                    >
                      Ketuk untuk lihat
                    </div>
                  </div>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </section>

        {/* 6. KONFIRMASI KEHADIRAN (GOOGLE SHEETS) */}
        <section style={{ ...sectionStyle, gap: 20 }}>
          <RevealOnScroll fromY={36} style={{ width: "100%" }}>
            <form
              onSubmit={handleSubmit}
              className="anim-sweep"
              style={{
                width: "100%",
                background: "#EFE3CE",
                color: "#071629",
                borderRadius: 24,
                padding: "26px 20px 22px",
                boxSizing: "border-box",
                border: "1px solid #EFE3CE",
                boxShadow:
                  "inset 0 0 0 1px rgba(7, 22, 41, 0.28), 0 20px 50px rgba(0, 0, 0, 0.45)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div style={{ textAlign: "center", marginBottom: 18 }}>
                <div
                  style={{
                    fontSize: 9.5,
                    letterSpacing: 3.2,
                    textTransform: "uppercase",
                    fontWeight: 700,
                    marginBottom: 2,
                  }}
                >
                  KONFIRMASI
                </div>
                <div
                  style={{
                    fontSize: 34,
                    lineHeight: 1.1,
                    fontFamily: "'Pinyon Script', cursive",
                  }}
                >
                  Kehadiran
                </div>
                <HairlineDivider color="#071629" width={26} margin="8px auto 0" />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label
                  style={{
                    display: "block",
                    fontSize: 12,
                    fontStyle: "italic",
                    marginBottom: 4,
                  }}
                >
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Tulis nama kamu..."
                  required
                  style={{
                    width: "100%",
                    border: "none",
                    borderBottom: "1px solid #071629",
                    background: "transparent",
                    color: "#071629",
                    padding: "6px 2px",
                    fontSize: 13,
                    fontFamily: "'Cormorant Garamond', serif",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div style={{ marginBottom: 16 }}>
                <div
                  style={{
                    fontSize: 12,
                    fontStyle: "italic",
                    marginBottom: 8,
                  }}
                >
                  Keterangan Hadir
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  {[
                    { label: "Ya, Hadir", value: "Ya" },
                    { label: "Tidak Hadir", value: "Tidak" },
                  ].map((opsi) => {
                    const aktif = kehadiran === opsi.value;
                    return (
                      <button
                        key={opsi.value}
                        type="button"
                        onClick={(e) => {
                          spawnBurst(e.clientX, e.clientY);
                          setKehadiran(opsi.value);
                        }}
                        className="action-btn"
                        style={{
                          flex: 1,
                          height: 32,
                          borderRadius: 999,
                          border: "1px solid #071629",
                          background: aktif ? "#071629" : "transparent",
                          color: aktif ? "#EFE3CE" : "#071629",
                          fontSize: 12,
                          fontFamily: "'Cormorant Garamond', serif",
                          fontStyle: "italic",
                          cursor: "pointer",
                        }}
                      >
                        {opsi.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label
                  style={{
                    display: "block",
                    fontSize: 12,
                    fontStyle: "italic",
                    marginBottom: 6,
                  }}
                >
                  Ucapan &amp; Doa
                </label>
                <textarea
                  value={ucapan}
                  onChange={(e) => setUcapan(e.target.value)}
                  placeholder="Titip doa & harapan untuk Aya..."
                  rows={4}
                  style={{
                    width: "100%",
                    borderRadius: 14,
                    border: "1px solid rgba(7, 22, 41, 0.55)",
                    background: "rgba(255, 255, 255, 0.35)",
                    color: "#071629",
                    padding: "10px 12px",
                    fontSize: 12,
                    fontFamily: "'Cormorant Garamond', serif",
                    resize: "none",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={statusKirim === "loading"}
                className="action-btn"
                style={{
                  width: "100%",
                  height: 36,
                  borderRadius: 999,
                  border: "1px solid #071629",
                  background: "#071629",
                  color: "#EFE3CE",
                  fontSize: 12.5,
                  letterSpacing: 2.2,
                  textTransform: "uppercase",
                  fontFamily: "'Cormorant Garamond', serif",
                  cursor: "pointer",
                }}
              >
                {statusKirim === "loading" ? "Mengirim..." : "Kirim Konfirmasi"}
              </button>

              {statusKirim === "success" && (
                <div
                  className="anim-modal"
                  style={{
                    marginTop: 10,
                    fontSize: 12,
                    textAlign: "center",
                    fontStyle: "italic",
                  }}
                >
                  Konfirmasi kamu sudah terkirim. Terima kasih!
                </div>
              )}

              {statusKirim === "error" && (
                <div
                  className="anim-modal"
                  style={{
                    marginTop: 10,
                    fontSize: 12,
                    textAlign: "center",
                    fontStyle: "italic",
                  }}
                >
                  Terjadi kendala saat mengirim. Coba lagi sebentar ya.
                </div>
              )}
            </form>
          </RevealOnScroll>

          {daftarUcapan.length > 0 && (
            <div
              style={{
                width: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 10,
                color: "#EFE3CE",
              }}
            >
              {daftarUcapan.map((item, idx) => (
                <div
                  key={`${item.nama}-${idx}`}
                  className="anim-modal"
                  style={{
                    border: "1px solid rgba(239, 227, 206, 0.4)",
                    borderRadius: 16,
                    padding: "10px 14px",
                    background: "rgba(239, 227, 206, 0.05)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 12,
                      fontWeight: 700,
                      marginBottom: 4,
                    }}
                  >
                    <span>{item.nama}</span>
                    <span style={{ fontStyle: "italic", fontWeight: 400 }}>
                      {item.kehadiran}
                    </span>
                  </div>
                  {item.ucapan && (
                    <p style={{ margin: 0, fontSize: 12, fontStyle: "italic" }}>
                      &ldquo;{item.ucapan}&rdquo;
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 7. PENUTUP / TERIMA KASIH */}
        <section style={sectionStyle}>
          <RevealOnScroll fromY={36}>
            <div
              style={{
                width: 337,
                height: 520,
                borderRadius: 24,
                border: "1px solid rgba(239, 227, 206, 0.45)",
                boxShadow: "0 20px 50px rgba(0, 0, 0, 0.4)",
                padding: "44px 28px 36px",
                boxSizing: "border-box",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "space-between",
                textAlign: "center",
                color: "#EFE3CE",
              }}
            >
              <RevealOnScroll delay={100} fromY={16}>
                <p
                  style={{
                    margin: 0,
                    fontSize: 13,
                    fontStyle: "italic",
                    fontWeight: 300,
                    lineHeight: 1.6,
                    letterSpacing: 0.4,
                    opacity: 0.9,
                    maxWidth: 240,
                  }}
                >
                  Kehadiran dan doa hangat kalian adalah hadiah terbaik untuk perayaan ini.
                </p>
              </RevealOnScroll>

              <RevealOnScroll delay={220} fromY={20}>
                <div>
                  <div
                    style={{
                      fontSize: 19,
                      fontStyle: "italic",
                      fontWeight: 400,
                      letterSpacing: 4,
                      lineHeight: 1.35,
                      marginBottom: 6,
                    }}
                  >
                    TERIMA KASIH
                  </div>

                  <HairlineDivider color="#EFE3CE" width={28} margin="8px auto 12px" />

                  <div
                    style={{
                      fontSize: 32,
                      fontFamily: "'Pinyon Script', cursive",
                      lineHeight: 1.2,
                      letterSpacing: 0.6,
                    }}
                  >
                    With love, Aya
                  </div>
                </div>
              </RevealOnScroll>

              <RevealOnScroll delay={320} fromY={16}>
                <button
                  type="button"
                  onClick={(e) => {
                    spawnBurst(e.clientX, e.clientY);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="action-btn"
                  style={{
                    background: "transparent",
                    color: "#EFE3CE",
                    border: "1px solid rgba(239, 227, 206, 0.55)",
                    borderRadius: 999,
                    padding: "7px 18px",
                    fontSize: 11,
                    fontStyle: "italic",
                    letterSpacing: 1.2,
                    cursor: "pointer",
                  }}
                >
                  Kembali ke Atas
                </button>
              </RevealOnScroll>
            </div>
          </RevealOnScroll>
        </section>
      </main>

      {/* LIGHTBOX GALERI */}
      {fotoAktif && (
        <div
          onClick={() => setFotoAktif(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 60,
            background: "rgba(4, 13, 24, 0.88)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="anim-modal"
            style={{
              background: "#EFE3CE",
              color: "#071629",
              borderRadius: 20,
              padding: 16,
              maxWidth: 320,
              width: "100%",
              textAlign: "center",
              boxShadow: "0 24px 60px rgba(0, 0, 0, 0.6)",
            }}
          >
            <img
              src={fotoAktif.src}
              alt={fotoAktif.label}
              style={{
                width: "100%",
                maxHeight: 360,
                objectFit: "cover",
                borderRadius: 14,
                marginBottom: 12,
              }}
            />
            <div
              style={{
                fontStyle: "italic",
                letterSpacing: 4,
                fontSize: 16,
                marginBottom: 6,
              }}
            >
              {fotoAktif.label}
            </div>
            <p style={{ margin: "0 0 12px", fontSize: 12, fontStyle: "italic" }}>
              {fotoAktif.caption}
            </p>
            <button
              type="button"
              onClick={() => setFotoAktif(null)}
              className="action-btn"
              style={{
                background: "#071629",
                color: "#EFE3CE",
                border: "none",
                borderRadius: 12,
                padding: "6px 16px",
                fontFamily: "'Cormorant Garamond', serif",
                cursor: "pointer",
              }}
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* TOMBOL MUSIK DI TENGAH BAWAH */}
      {terbuka && (
        <button
          type="button"
          onClick={toggleMusik}
          aria-label={sedangDiputar ? "Matikan musik" : "Putar musik"}
          className={`${sedangDiputar ? "anim-music-active" : "action-btn"}`}
          style={{
            position: "fixed",
            bottom: 20,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 40,
            width: 38,
            height: 38,
            borderRadius: "50%",
            border: "1px solid #EFE3CE",
            background: "rgba(7, 22, 41, 0.88)",
            color: "#EFE3CE",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 13,
            cursor: "pointer",
            backdropFilter: "blur(4px)",
          }}
        >
          {sedangDiputar ? "❚❚" : "♪"}
        </button>
      )}
    </div>
  );
}