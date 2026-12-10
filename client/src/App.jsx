import { useMemo, useState, useEffect } from 'react'
import './App.css'
import { contactPayload } from './contactPayload.js'
import { AuthForm, Manage, api } from './Management.jsx'

const portfolio = {
  name: 'Chhay Khy Lim',
  initials: 'CL',
  role: 'AI Software Engineering Student',
  location: 'Toronto, Ontario',
  email: 'Lchhaykhy@gmail.com',
  phone: '(437) 858-5504',
  github: 'https://github.com/Lim-Chhay-Khy',
  resumeUrl: '/resume.pdf',
  portraitUrl: '/headshot.jpg',
  mission:
    'I build accessible, responsive web applications that turn practical ideas into clean digital experiences.',
  about:
    'I am an AI Software Engineering student focused on front-end engineering, React development, and practical problem solving. I enjoy creating interfaces that are clear, reliable, and easy for people to use.',
}

const pages = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Me' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'services', label: 'Services' },
  { id: 'contact', label: 'Contact Me' },
]

const services = [
  {
    title: 'Database Design & SQL',
    image: '/service-ui.jpg',
    description:
      'Relational database design in Oracle SQL, including tables, primary/foreign key constraints, sample data, and queries using joins, grouping, and aggregates.',
  },
  {
    title: 'Windows Forms Applications',
    image: '/service-web.jpg',
    description:
      'Desktop applications in C# with object-oriented classes, GUI event handling, input validation, and clear error handling.',
  },
  {
    title: 'Python & Java Programming',
    image: '/service-code.jpg',
    description:
      'Console and file-based programs in Python and Java, including calculations, transaction logging, and well-structured classes.',
  },
  {
    title: 'Web Development',
    image: '/service-app.jpg',
    description:
      'Responsive websites and React interfaces built with clean structure, reusable components, and accessible markup.',
  },
]

const emptyForm = {
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  message: '',
}

function App() {
  const [auth, setAuth] = useState(() => { try { return JSON.parse(sessionStorage.getItem('auth')) } catch { return null } })
  const [projects, setProjects] = useState([])
  const [education, setEducation] = useState([])
  const [dataError, setDataError] = useState('')
  function refresh() { Promise.all([api('/api/projects'), api('/api/education')]).then(([p,e])=>{setProjects(p);setEducation(e);setDataError('')}).catch(e=>setDataError(e.message)) }
  useEffect(refresh, [])
  function login(value) { sessionStorage.setItem('auth', JSON.stringify(value)); setAuth(value); changePage('home') }
  async function logout() { try { await api('/auth/signout') } finally { sessionStorage.removeItem('auth');setAuth(null);changePage('home') } }
  const [activePage, setActivePage] = useState('home')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [formData, setFormData] = useState(emptyForm)
  const [submittedContact, setSubmittedContact] = useState(null)
  const [contactError, setContactError] = useState('')
  const [contactLoading, setContactLoading] = useState(false)

  const currentPageLabel = useMemo(
    () => pages.find((page) => page.id === activePage)?.label ?? 'Home',
    [activePage],
  )

  function changePage(pageId) {
    setActivePage(pageId)
    setMobileMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleInputChange(event) {
    const { name, value } = event.target
    setFormData((currentData) => ({ ...currentData, [name]: value }))
  }

  async function handleContactSubmit(event) {
    event.preventDefault()
    setContactError('')
    setContactLoading(true)
    try {
      const response = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${auth?.token}` },
        body: JSON.stringify(contactPayload(formData)),
      })
      if (!response.ok) {
        const result = await response.json().catch(() => ({}))
        throw new Error(result.error || 'Unable to save contact. Try again.')
      }
      setSubmittedContact(formData)
      setFormData(emptyForm)
      changePage('home')
    } catch (error) {
      setContactError(error.message)
    } finally {
      setContactLoading(false)
    }
  }

  function renderPage() {
    switch (activePage) {
      case 'signup': return <AuthForm signup onDone={()=>changePage('signin')} />
      case 'signin': return <AuthForm onDone={login} />
      case 'admin': return auth?.user.role==='admin' ? <Manage auth={auth} onChange={refresh} /> : <p>Admin access required.</p>
      case 'about':
        return <AboutPage onNavigate={changePage} />
      case 'projects':
        return <ProjectsPage projects={projects} />
      case 'education':
        return <EducationPage education={education} />
      case 'services':
        return <ServicesPage onNavigate={changePage} />
      case 'contact':
        return (
          <ContactPage
            canEdit={auth?.user.role==='admin'}
            formData={formData}
            onChange={handleInputChange}
            onSubmit={handleContactSubmit}
            error={contactError}
            loading={contactLoading}
          />
        )
      default:
        return <HomePage submittedContact={submittedContact} onNavigate={changePage} projectCount={projects.filter((project) => project.title?.trim()).length} />
    }
  }

  return (
    <div className="site-shell">
      <Header
        auth={auth} onLogout={logout}
        activePage={activePage}
        currentPageLabel={currentPageLabel}
        mobileMenuOpen={mobileMenuOpen}
        onMenuToggle={() => setMobileMenuOpen((isOpen) => !isOpen)}
        onNavigate={changePage}
      />
      <main>{dataError && <p role="alert">{dataError}</p>}{renderPage()}</main>
      <Footer />
    </div>
  )
}

function Header({
  auth, onLogout,
  activePage,
  currentPageLabel,
  mobileMenuOpen,
  onMenuToggle,
  onNavigate,
}) {
  return (
    <header className="site-header">
      <button
        className="brand"
        type="button"
        onClick={() => onNavigate('home')}
        aria-label="Go to Home page"
      >
        <span className="brand-mark" aria-hidden="true">
          {portfolio.initials}
        </span>
        <span>
          <strong>{portfolio.name}</strong>
          <small>{portfolio.role}</small>
        </span>
      </button>

      <button
        className="menu-button"
        type="button"
        aria-expanded={mobileMenuOpen}
        aria-controls="site-navigation"
        onClick={onMenuToggle}
      >
        <span aria-hidden="true">{mobileMenuOpen ? 'Close' : 'Menu'}</span>
      </button>

      <nav
        id="site-navigation"
        className={mobileMenuOpen ? 'site-nav is-open' : 'site-nav'}
        aria-label={`Portfolio navigation, current page is ${currentPageLabel}`}
      >
        {pages.map((page) => (
          <button
            key={page.id}
            type="button"
            className={activePage === page.id ? 'nav-link active' : 'nav-link'}
            onClick={() => onNavigate(page.id)}
          >
            {page.label}
          </button>
        ))}
        {!auth && <><button className="nav-link" onClick={()=>onNavigate('signup')}>Sign Up</button><button className="nav-link" onClick={()=>onNavigate('signin')}>Sign In</button></>}
        {auth?.user.role==='admin' && <button className="nav-link" onClick={()=>onNavigate('admin')}>Admin Dashboard</button>}
        {auth && <button className="nav-link" onClick={onLogout}>Sign Out ({auth.user.role})</button>}
      </nav>
    </header>
  )
}

function HomePage({ submittedContact, onNavigate, projectCount }) {
  return (
    <section className="hero-section page-panel">
      <div className="hero-copy">
        {submittedContact && (
          <p className="success-message" role="status">
            Thank you, {submittedContact.firstName}. Your message was captured.
          </p>
        )}
        <p className="eyebrow">{portfolio.location}</p>
        <h1>Welcome to my AI Software Engineering portfolio.</h1>
        <p className="hero-text">{portfolio.mission}</p>
        <div className="action-row">
          <button className="primary-action" type="button" onClick={() => onNavigate('about')}>
            About Me
          </button>
          <button className="secondary-action" type="button" onClick={() => onNavigate('projects')}>
            View Projects
          </button>
        </div>
      </div>
      <div className="hero-visual" aria-label="Portfolio highlights">
        <div className="metric">
          <strong>6</strong>
          <span>portfolio pages</span>
        </div>
        <div className="metric">
          <strong>{projectCount}</strong>
          <span>featured projects</span>
        </div>
        <div className="metric wide">
          <strong>React</strong>
          <span>component-based site</span>
        </div>
      </div>
    </section>
  )
}

function AboutPage({ onNavigate }) {
  return (
    <section className="split-page page-panel">
      <div className="portrait-frame">
        <img src={portfolio.portraitUrl} alt={`Portrait of ${portfolio.name}`} decoding="async" />
      </div>
      <div className="page-copy">
        <p className="eyebrow">About Me</p>
        <h1>{portfolio.name}</h1>
        <p>{portfolio.about}</p>
        <div className="detail-list">
          <span>{portfolio.role}</span>
          <span>{portfolio.location}</span>
          <span>{portfolio.email}</span>
        </div>
        <div className="action-row">
          <a className="primary-action" href={portfolio.resumeUrl} target="_blank">
            Resume PDF
          </a>
          <button className="secondary-action" type="button" onClick={() => onNavigate('contact')}>
            Contact Me
          </button>
        </div>
      </div>
    </section>
  )
}

function ProjectImage({ src, title }) {
  const [failed, setFailed] = useState(false)
  if (!src?.trim() || failed) {
    return <div className="project-image-placeholder" role="img" aria-label={`${title}: image not available`}>
      <strong>{title}</strong>
      <span>Project image coming soon</span>
    </div>
  }
  return <img src={src} alt={`${title} project preview`} loading="lazy" decoding="async" onError={() => setFailed(true)} />
}

function ProjectsPage({ projects }) {
  const visibleProjects = projects.filter((project) => project.title?.trim())
  return (
    <section className="page-panel">
      <PageIntro
        eyebrow="Projects"
        title="Selected work I want to highlight."
        text="A collection of my academic and personal projects, showcasing my software development, databases, and application design skills."
      />
      {visibleProjects.length === 0 && <p>No projects are available yet.</p>}
      <div className="card-grid three-column">
        {visibleProjects.map((project) => {
          const metadata = [project.context, 'Toronto, ON', project.date].filter((item) => item?.trim())
          const highlights = (project.highlights ?? []).filter((item) => item?.trim())
          const tags = (project.tags ?? []).filter((item) => item?.trim())
          return (
            <article className="feature-card project-card" key={project._id || project.title}>
              <ProjectImage key={project.image || 'no-image'} src={project.image} title={project.title} />
              <div className="project-card-content">
                <h2>{project.title}</h2>
                {project.subtitle?.trim() && <p className="project-subtitle">{project.subtitle}</p>}
                <p className="project-meta">{metadata.join(' | ')}</p>
                {highlights.length > 0 && (
                  <ul className="project-highlights">
                    {highlights.map((item, index) => <li key={index}>{item}</li>)}
                  </ul>
                )}
                {tags.length > 0 && (
                  <ul className="tag-list" aria-label="Technologies used">
                    {tags.map((tag, index) => <li key={index}>{tag}</li>)}
                  </ul>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function EducationPage({education}) {
  return (
    <section className="page-panel">
      <PageIntro
        eyebrow="Education"
        title="Academic and professional qualifications."
        text="This timeline lists the dates, credentials, and learning areas that support my software development work."
      />
      <div className="timeline">
        {education.map((item) => (
          <article className="timeline-item" key={item._id || `${item.date}-${item.credential}`}>
            <span>{item.date}</span>
            <div>
              <h2>{item.credential}</h2>
              <h3>{item.institution}</h3>
              <p>{item.details}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function ServicesPage({ onNavigate }) {
  return (
    <section className="page-panel">
      <PageIntro
        eyebrow="Services"
        title="Ways I can help with digital projects."
        text="These services reflect the practical skills I am developing through my coursework in databases, desktop applications, and programming."
      />
      <div className="card-grid two-column">
        {services.map((service) => (
          <article className="service-card" key={service.title}>
            <img src={service.image} alt="" loading="lazy" decoding="async" />
            <div>
              <h2>{service.title}</h2>
              <p>{service.description}</p>
            </div>
          </article>
        ))}
      </div>
      <button className="primary-action section-action" type="button" onClick={() => onNavigate('contact')}>
        Start a Conversation
      </button>
    </section>
  )
}

function ContactPage({ canEdit, formData, onChange, onSubmit, error, loading }) {
  return (
    <section className="contact-layout page-panel">
      <div className="contact-panel">
        <p className="eyebrow">Contact Me</p>
        <h1>Let&apos;s connect.</h1>
        <p>
          Use the form to send a message. Your contact details will be saved to the Portfolio database.
          You can also include a phone number and message for this form.
        </p>
        <div className="contact-details" aria-label="Contact information">
          <a href={`mailto:${portfolio.email}`}>{portfolio.email}</a>
          <a href={`tel:${portfolio.phone.replace(/\D/g, '')}`}>{portfolio.phone}</a>
          <span>{portfolio.location}</span>
          <a href={portfolio.github} target="_blank">
            GitHub
          </a>
        </div>
      </div>

      <form className="contact-form" onSubmit={onSubmit}>
        {!canEdit && <p className="full-field">Contact records can only be created by the administrator.</p>}
        <fieldset disabled={!canEdit} style={{display:"contents"}}>
        <label>
          First Name
          <input
            name="firstName"
            value={formData.firstName}
            onChange={onChange}
            autoComplete="given-name"
            required
          />
        </label>
        <label>
          Last Name
          <input
            name="lastName"
            value={formData.lastName}
            onChange={onChange}
            autoComplete="family-name"
            required
          />
        </label>
        <label>
          Contact Number
          <input
            name="phone"
            type="tel"
            value={formData.phone}
            onChange={onChange}
            autoComplete="tel"
            required
          />
        </label>
        <label>
          Email Address
          <input
            name="email"
            type="email"
            value={formData.email}
            onChange={onChange}
            autoComplete="email"
            required
          />
        </label>
        <label className="full-field">
          Message
          <textarea
            name="message"
            value={formData.message}
            onChange={onChange}
            rows="6"
            required
          />
        </label>
        {error && <p className="full-field" role="alert" style={{ color: '#b42318' }}>{error}</p>}
        <button className="primary-action full-field" type="submit" disabled={loading}>
          {loading ? 'Saving...' : 'Send Message'}
        </button>
        </fieldset>
      </form>
    </section>
  )
}

function PageIntro({ eyebrow, title, text }) {
  return (
    <div className="page-intro">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{text}</p>
    </div>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <p>&copy; 2026 {portfolio.name}. Built with React for COMP229.</p>
    </footer>
  )
}

export default App
