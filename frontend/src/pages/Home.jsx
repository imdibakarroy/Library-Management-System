import React, { createElement } from 'react'
import Sidebar from '../components/Sidebar'
import { ArrowRight, BookMarked, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../shared/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { homeStyles } from '../assets/dummyStyles';

const navItems = [
  {
    label: "Student Dashboard",
    description: "Open issued books, fines, and profile details",
    href: "/user/dashboard",
    match: "/user",
    icon: "dashboard",
  },
  {
    label: "Admin Dashboard",
    description: "Manage student issues, returns, and fines",
    href: "/admin/dashboard",
    match: "/admin",
    icon: "admin",
  },
];

const features = [
  {
    icon: BookMarked,
    title: "Manual book issuing",
    text: "Track manual book issues, due dates, returns, and dynamic fine calculations in one workflow.",
  },
  {
    icon: User,
    title: "Student self-service",
    text: "Students can review borrowed books, pending fines, academic details, and recent activity quickly.",
  },
  {
    icon: ShieldCheck,
    title: "Admin desk controls",
    text: "Library staff can manage student records, manual book issues, overdue items, and fine settings from the admin area.",
  },
];


function Home() {

  const {currentUser, logout} = useAuth();
  const navigate = useNavigate();

     const footerItems = currentUser
    ? [
        {
          label: "Logout",
          icon: "login",
          kind: "primary",
          action: () => {
            logout();
            navigate("/");
          },
        },
      ]
    : [
        { label: "Login", href: "/login", icon: "login", kind: "primary" },
        {
          label: "Sign Up",
          href: "/signup",
          icon: "signup",
          kind: "secondary",
        },
      ];
  return (
    <div className={homeStyles.layoutContainer}>
      <Sidebar title="selfwise" subtitle="Library management portal"
      badge="Beautiful theme"
      navItems={navItems} 
      footerItems={footerItems}
     />
     <main className={homeStyles.mainContent}>
      <div className={homeStyles.innerContainer}>
        <section className={homeStyles.heroSection}>
          <div className={homeStyles.heroGrid}>
            <div>
              <span className={homeStyles.heroBadge}>
                Library Management Website
              </span>
              <h1 className={homeStyles.heroTitle}>
                Manage Students, Books, Returns and Fines in One Library Dashboard
              </h1>
              <p className={homeStyles.heroText}>
                This library management portal gives students a focused
                borrowing dashboard and gives admins a practical workspacefor
                manual circulation, user records and overdue tracking record.
              </p>

              <div className={homeStyles.heroButtons}>{
              currentUser ? (
                <Link to={currentUser.role ==="admin" ?
                   "/admin/dashboard":"/user/dashboard"
                } className={homeStyles.heroButtonPrimary}>
                  Go To Dashboard
                  <ArrowRight size={16}/>
                </Link>
              ): (
                <>
                <Link to='/signup' className={homeStyles.heroButtonPrimary}>
                  Create Account
                  <ArrowRight size={16}/>
                </Link>

                <Link to='/login' className={homeStyles.heroButtonSecondary}>
                  Login Now
                  <ArrowRight size={16}/>
                </Link>
                </>
              )}
               </div>
            </div>      
            <div className="grid gap-4">
              <div className={homeStyles.infoCard}>
                <p className={homeStyles.infoCardLabel}>Library Workflow</p>
                <p className={homeStyles.infoCardTitle}>
                  Seperate students and admin dashboars builts for
                  daily library operation.
                </p>

                <p className={homeStyles.infoCardText}>
                  Monitor issue activity, keep profile records updated,
                  and track uverdue and follow up without leaving the system.                   
                </p>
              </div>
            </div>      
          </div>          
        </section>
        <section className={homeStyles.featuresGrid}>
          {features.map(({icon, title, text}) => (
            <article key={title} className={homeStyles.featureCard}>
              <span className={homeStyles.featureIconWrapper}>
                {createElement(icon, {size:22})}
              </span>
              <h2 className={homeStyles.featureTitle}>{title}</h2>
              <p className={homeStyles.featureText}>{text}</p>
            </article>
          ))} 
        </section>
      </div>

     </main>
    </div>
  )
}

export default Home
