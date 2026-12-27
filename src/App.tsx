import { useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { Environment, Float, OrbitControls, PerspectiveCamera, Text } from '@react-three/drei'
import { ArrowDown, ArrowLeft, ArrowRight, CalendarDays, Check, ChevronDown, Clapperboard, Clock3, Film, MapPin, Menu, Play, RotateCcw, Ticket, Volume2, X } from 'lucide-react'
import * as THREE from 'three'

type SeatStatus = 'free' | 'taken' | 'selected'
type SeatData = { row: number; seat: number; x: number; z: number; status: SeatStatus }

const movies = [
  { title: 'Дюна: Часть вторая', genre: 'Фантастика · Приключения', duration: '2 ч 46 мин', rating: '16+', image: 'https://image.tmdb.org/t/p/w780/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg', tag: 'ХИТ ПРОКАТА' },
  { title: 'Головоломка 2', genre: 'Мультфильм · Комедия', duration: '1 ч 36 мин', rating: '6+', image: 'https://image.tmdb.org/t/p/w780/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg', tag: 'ДЛЯ ВСЕЙ СЕМЬИ' },
  { title: 'Дэдпул и Росомаха', genre: 'Боевик · Фантастика', duration: '2 ч 7 мин', rating: '18+', image: 'https://image.tmdb.org/t/p/w780/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg', tag: 'ПРЕМЬЕРА' },
]

function Seat({ position, status, onClick }: { position: [number, number, number]; status: SeatStatus; onClick: () => void }) {
  const color = status === 'taken' ? '#333b4b' : status === 'selected' ? '#f5b84b' : '#2d8dff'
  return <group position={position} onClick={(e) => { e.stopPropagation(); if (status !== 'taken') onClick() }}>
    <mesh position={[0, 0.22, 0]} castShadow>
      <boxGeometry args={[0.62, 0.34, 0.58]} />
      <meshStandardMaterial color={color} metalness={0.28} roughness={0.38} />
    </mesh>
    <mesh position={[0, 0.58, -0.22]} castShadow>
      <boxGeometry args={[0.62, 0.72, 0.16]} />
      <meshStandardMaterial color={color} metalness={0.2} roughness={0.42} />
    </mesh>
    <mesh position={[-0.34, 0.35, -0.01]}><boxGeometry args={[0.09, 0.34, 0.52]} /><meshStandardMaterial color="#17263d" /></mesh>
    <mesh position={[0.34, 0.35, -0.01]}><boxGeometry args={[0.09, 0.34, 0.52]} /><meshStandardMaterial color="#17263d" /></mesh>
  </group>
}

function TheaterScene({ selected, toggleSeat }: { selected: string[]; toggleSeat: (id: string) => void }) {
  const seats = useMemo<SeatData[]>(() => {
    const list: SeatData[] = []
    for (let row = 0; row < 8; row++) {
      for (let seat = 0; seat < 12; seat++) {
        const id = `${row + 1}-${seat + 1}`
        const taken = [ '1-4', '2-8', '3-2', '3-3', '4-10', '5-6', '6-1', '7-11', '8-5' ].includes(id)
        list.push({ row: row + 1, seat: seat + 1, x: (seat - 5.5) * 0.83, z: (row - 3.5) * 1.02, status: taken ? 'taken' : selected.includes(id) ? 'selected' : 'free' })
      }
    }
    return list
  }, [selected])

  return <Canvas shadows dpr={[1, 1.8]} gl={{ antialias: true }}>
    <PerspectiveCamera makeDefault position={[0, 10, 15]} fov={42} />
    <ambientLight intensity={0.8} />
    <spotLight position={[0, 12, 3]} angle={0.65} penumbra={0.7} intensity={150} castShadow color="#8bbcff" />
    <pointLight position={[-8, 3, -3]} intensity={35} color="#176bff" />
    <pointLight position={[8, 3, -3]} intensity={28} color="#8a45ff" />
    <Environment preset="city" />
    <mesh position={[0, -0.28, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[15, 11]} /><meshStandardMaterial color="#0b1424" roughness={0.86} />
    </mesh>
    <mesh position={[0, 2.2, -5.15]}><boxGeometry args={[11, 3.1, 0.18]} /><meshStandardMaterial color="#121c30" emissive="#061c46" emissiveIntensity={0.65} /></mesh>
    <mesh position={[0, 2.2, -5.03]}><planeGeometry args={[9.8, 2.3]} /><meshBasicMaterial color="#101d32" /></mesh>
    <Text position={[0, 2.15, -4.92]} fontSize={0.46} color="#8ebeff" anchorX="center" anchorY="middle" letterSpacing={0.12}>ЭКРАН</Text>
    {seats.map(s => {
      const id = `${s.row}-${s.seat}`
      return <Seat key={id} position={[s.x, 0, s.z]} status={s.status} onClick={() => toggleSeat(id)} />
    })}
    <OrbitControls enablePan={false} minDistance={8} maxDistance={23} minPolarAngle={0.35} maxPolarAngle={1.42} target={[0, 0.2, 0]} />
  </Canvas>
}

export default function App() {
  const [selected, setSelected] = useState<string[]>([])
  const [activeMovie, setActiveMovie] = useState(0)
  const [showHall, setShowHall] = useState(false)
  const [activeTime, setActiveTime] = useState('19:40')
  const [mobileMenu, setMobileMenu] = useState(false)
  const movie = movies[activeMovie]
  const toggleSeat = (id: string) => setSelected(current => current.includes(id) ? current.filter(x => x !== id) : [...current, id])
  const total = selected.length * 420

  return <main>
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><Clapperboard size={22} /></span><span>MULTIPLEX<small>MEGANOM · SIMFEROPOL</small></span></a>
      <nav className={mobileMenu ? 'nav open' : 'nav'}><a href="#movies">Фильмы</a><a href="#schedule">Расписание</a><a href="#experience">3D-зал</a><a href="#about">О кинотеатре</a></nav>
      <div className="header-actions"><span className="location"><MapPin size={14}/> Меганом</span><button className="menu-btn" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Меню">{mobileMenu ? <X/> : <Menu/>}</button><a className="ticket-btn" href="#schedule"><Ticket size={16}/> Купить билет</a></div>
    </header>

    <section className="hero">
      <div className="hero-glow" />
      <div className="hero-copy"><div className="eyebrow"><span/> КИНО НАЧИНАЕТСЯ ЗДЕСЬ</div><h1>БОЛЬШЕ,<br/><em>ЧЕМ КИНО.</em></h1><p>Погрузись в историю. Почувствуй каждый кадр.<br/>Твой кинотеатр в самом сердце Симферополя.</p><div className="hero-cta"><a className="primary-btn" href="#movies">Выбрать фильм <ArrowRight size={17}/></a><a className="ghost-btn" href="#experience"><Play size={15}/> Исследовать 3D-зал</a></div><div className="hero-meta"><span><MapPin size={15}/> ТРЦ «Меганом»</span><span><Clapperboard size={15}/> Большой экран</span><span><Volume2 size={15}/> Объёмный звук</span></div></div>
      <div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-poster"><img src={movie.image} alt={movie.title}/><div className="poster-shade"/><div className="poster-caption"><span>СЕГОДНЯ В КИНО</span><strong>{movie.title}</strong></div></div><div className="floating-chip"><span className="live-dot"/> СЕАНСЫ СЕГОДНЯ</div></div>
      <div className="hero-index">01 <span/> 03</div>
    </section>

    <section className="section movies-section" id="movies">
      <div className="section-head"><div><div className="eyebrow">ВЫБИРАЙ СВОЮ ИСТОРИЮ</div><h2>Сейчас в кино<span>.</span></h2></div><a href="#schedule" className="text-link">Все фильмы <ArrowRight size={16}/></a></div>
      <div className="movie-grid">{movies.map((m, i) => <article className={activeMovie === i ? 'movie-card active' : 'movie-card'} key={m.title} onClick={() => setActiveMovie(i)}><div className="movie-image"><img src={m.image} alt={m.title}/><span className="movie-tag">{m.tag}</span><button className="play-overlay" aria-label="Выбрать фильм"><Play fill="currentColor"/></button></div><div className="movie-info"><div><h3>{m.title}</h3><p>{m.genre}</p></div><span className="age">{m.rating}</span></div><div className="movie-foot"><span><Clock3 size={13}/>{m.duration}</span><span className="choose-label">{activeMovie === i ? 'Выбран' : 'Выбрать фильм'} <ArrowRight size={14}/></span></div></article>)}</div>
    </section>

    <section className="experience-section" id="experience">
      <div className="experience-copy"><div className="eyebrow">НОВЫЙ УРОВЕНЬ ВЫБОРА МЕСТ</div><h2>Выбери место.<br/><em>Ощути пространство.</em></h2><p>Не просто схема зала — настоящий интерактивный 3D-вид. Рассмотри каждый ряд, поверни зал и выбери кресло с удобного ракурса.</p><div className="feature-list"><span><Check/> Реальная перспектива</span><span><Check/> Свободные и занятые места</span><span><Check/> Управление камерой 360°</span></div><button className="primary-btn" onClick={() => setShowHall(true)}>Открыть 3D-зал <ArrowRight size={17}/></button></div>
      <div className="scene-preview"><div className="scene-label"><span className="live-dot"/> ИНТЕРАКТИВНАЯ МОДЕЛЬ</div><div className="scene-canvas"><TheaterScene selected={selected} toggleSeat={toggleSeat}/></div><div className="scene-hint"><RotateCcw size={13}/> Перетаскивай, чтобы повернуть зал</div></div>
    </section>

    <section className="section schedule-section" id="schedule"><div className="section-head"><div><div className="eyebrow">ПЛАНИРУЙ КИНОВЕЧЕР</div><h2>Ближайшие сеансы<span>.</span></h2></div><div className="date-pill"><CalendarDays size={16}/> Сегодня, 27 декабря <ChevronDown size={15}/></div></div><div className="schedule-card"><div className="schedule-movie"><img src={movie.image} alt=""/><div><strong>{movie.title}</strong><span>{movie.genre} · {movie.duration}</span></div></div><div className="times" id="schedule-times">{['12:20','14:50','17:10','19:40','21:55'].map(t => <button key={t} className={activeTime === t ? 'time active' : 'time'} onClick={() => {setActiveTime(t);setShowHall(true)}}>{t}<small>от 420 ₽</small></button>)}</div></div></section>

    <section className="location-section" id="about"><div><div className="eyebrow">МЫ ЖДЁМ ТЕБЯ</div><h2>Встречаемся<br/>в Меганоме<span>.</span></h2><p><MapPin size={17}/> Симферополь, Евпаторийское шоссе, 8<br/>ТРЦ «Меганом», 2 этаж</p></div><div className="location-card"><div className="location-icon"><Film size={28}/></div><strong>Мультиплекс</strong><span>Кинотеатр · ТРЦ «Меганом»</span><a href="https://maps.google.com/?q=ТРЦ+Меганом+Симферополь" target="_blank" rel="noreferrer">Построить маршрут <ArrowRight size={15}/></a></div></section>

    <footer><a className="brand" href="#"><span className="brand-mark"><Clapperboard size={20}/></span><span>MULTIPLEX<small>MEGANOM · SIMFEROPOL</small></span></a><span>© 2026 Мультиплекс Меганом. Концепт сайта.</span><a href="#top">Наверх ↑</a></footer>

    {showHall && <div className="modal-backdrop" onClick={() => setShowHall(false)}><div className="hall-modal" onClick={e => e.stopPropagation()}><div className="modal-head"><div><div className="eyebrow">ВЫБОР МЕСТ</div><h2>Зал 1 <span>·</span> {activeTime}</h2></div><button className="close-btn" onClick={() => setShowHall(false)}><X/></button></div><div className="modal-scene"><TheaterScene selected={selected} toggleSeat={toggleSeat}/></div><div className="seat-legend"><span><i className="free-dot"/> Свободно</span><span><i className="taken-dot"/> Занято</span><span><i className="selected-dot"/> Выбрано</span></div><div className="modal-bottom"><div><span>{selected.length ? selected.map(s => s.replace('-', ' ряд · место ')).join(', ') : 'Выберите места в зале'}</span><strong>{total.toLocaleString('ru-RU')} ₽</strong></div><button className="primary-btn" disabled={!selected.length}>Продолжить <ArrowRight size={16}/></button></div></div></div>}
  </main>
}