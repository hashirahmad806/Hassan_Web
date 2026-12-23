import { useState, useRef, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Phone, ArrowRight, ChevronDown, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { mainNavItems } from '@/content';
import { useContact, usePage } from '@/content/SiteContentProvider';
import { groupHref, groupId, namedTreatments, treatmentId } from '@/content/treatmentGroups';
import { useUIStore } from '@/store';
import { usePreloaderStore } from '@/store/preloaderStore';
import { formatPhoneLink, formatWhatsAppLink } from '@/utils';
import type { NavigationItem } from '@/types';
import styles from './Header.module.css';

/** Returns true if the given href matches or is a parent of the current pathname. */
function isRouteActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname.startsWith(href);
}

/**
 * Navigation bar. The Services menu lists whatever the client has on the Services page, so its
 * links always lead somewhere.
 */
export function Header() {
  const siteConfig = useContact();
  const { treatmentGroups } = usePage('servicesPage');
  const menuGroups = treatmentGroups
    .filter((group) => group.title)
    .map((group) => ({
      title: group.title,
      key: groupId(group) ?? group.title,
      href: groupHref(treatmentGroups, groupId(group)),
      items: namedTreatments(group).map((treatment) => ({
        label: treatment.title,
        href: `/services#${treatmentId(group, treatment)}`,
      })),
    }));
  const { mobileMenuOpen, navScrolled, setMobileMenuOpen, setNavScrolled, toggleMobileMenu } =
    useUIStore();
  const hasSeenIntro = usePreloaderStore((s) => s.hasSeenIntro);
  const location = useLocation();

  // Desktop hover state with delay buffer
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Mobile accordion state (single-expand with auto-collapse)
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);

  const clearHoverTimeout = useCallback(() => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
  }, []);

  const handleMouseEnter = useCallback(
    (itemId: string) => {
      clearHoverTimeout();
      setActiveDropdown(itemId);
    },
    [clearHoverTimeout],
  );

  const handleMouseLeave = useCallback(() => {
    clearHoverTimeout();
    hoverTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 150);
  }, [clearHoverTimeout]);

  const closeAllMenus = useCallback(() => {
    clearHoverTimeout();
    setActiveDropdown(null);
    setMobileMenuOpen(false);
  }, [clearHoverTimeout, setMobileMenuOpen]);

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => setNavScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [setNavScrolled]);

  // Reset dropdowns on route changes
  useEffect(() => {
    closeAllMenus();
    setMobileExpanded(null);
  }, [location.pathname, location.hash, closeAllMenus]);

  // Close dropdown on Escape key or outside click
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveDropdown(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // The Contact page has the booking form itself, and the top of the homepage its own button
  const isContact = location.pathname === '/contact';
  const isBookingHidden = location.pathname === '/' && !navScrolled && !mobileMenuOpen;

  const isServicesOpen = activeDropdown === 'services';

  // Over the homepage photo the bar has no background until the visitor scrolls or opens a menu
  const isOverPhoto = location.pathname === '/' && !activeDropdown && !mobileMenuOpen;
  const barStyle = navScrolled
    ? styles.headerScrolled
    : isOverPhoto
      ? styles.headerClear
      : styles.headerDefault;

  return (
    <motion.header
      className={`${styles.header} ${barStyle}`}
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1],
        delay: hasSeenIntro ? 0 : 0.9,
      }}
    >
      <div className={`${styles.inner} ${navScrolled ? styles.innerScrolled : ''}`}>
        {/* Brand hallmark */}
        <Link
          to="/"
          className={styles.brand}
          aria-label="Dr. Hassan, General Dentist"
          onClick={closeAllMenus}
        >
          <div className={styles.brandTop}>
            <span className={styles.brandTitle}>Dr. Hassan</span>
          </div>
          <span className={styles.brandSubtitle}>General Dentist</span>
        </Link>

        {/* ── Desktop Navigation Bar ──────────────────────── */}
        <nav className={styles.nav} aria-label="Main navigation" onMouseLeave={handleMouseLeave}>
          {mainNavItems.map((item: NavigationItem) => {
            const hasChildren = item.type !== 'link';
            const isMenuOpen = activeDropdown === item.id;
            const isCurrentPage = isRouteActive(location.pathname, item.href);

            return (
              <div
                key={item.id}
                className={styles.navItem}
                onMouseEnter={() =>
                  hasChildren ? handleMouseEnter(item.id) : handleMouseEnter('')
                }
              >
                <Link
                  to={item.href}
                  className={`${styles.navLink} ${isCurrentPage ? styles.navLinkActive : ''}`}
                  aria-expanded={hasChildren ? isMenuOpen : undefined}
                  aria-haspopup={hasChildren ? 'true' : undefined}
                >
                  <span>{item.label}</span>
                  {hasChildren && (
                    <ChevronDown
                      size={13}
                      className={`${styles.navChevron} ${isMenuOpen ? styles.navChevronOpen : ''}`}
                      aria-hidden="true"
                    />
                  )}
                  {/* Gold active/hover indicator */}
                  {(isCurrentPage || isMenuOpen) && (
                    <motion.span
                      className={styles.activeIndicator}
                      layoutId="activeNavIndicator"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      aria-hidden="true"
                    />
                  )}
                </Link>

                {/* ── SIMPLE DROPDOWN (About, Research, Journal) ── */}
                <AnimatePresence>
                  {hasChildren && item.type === 'dropdown' && isMenuOpen && item.dropdownItems && (
                    <div
                      className={`${styles.dropdownContainer} ${
                        item.id === 'journal' ? styles.dropdownContainerRight : ''
                      }`}
                      onMouseEnter={() => handleMouseEnter(item.id)}
                    >
                      <motion.div
                        className={styles.dropdownPanel}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      >
                        {item.dropdownItems.map((sub) => (
                          <Link
                            key={sub.label}
                            to={sub.href}
                            className={styles.dropdownItem}
                            onClick={closeAllMenus}
                          >
                            <div className={styles.dropdownItemHeader}>
                              <span className={styles.dropdownItemTitle}>{sub.label}</span>
                              <ChevronRight
                                size={13}
                                className={styles.dropdownItemArrow}
                                aria-hidden="true"
                              />
                            </div>
                            {sub.description && (
                              <span className={styles.dropdownItemDesc}>{sub.description}</span>
                            )}
                          </Link>
                        ))}
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </nav>

        {/* ── Action Buttons (Right) ──────────────────────── */}
        <div className={styles.actions}>
          {!isContact && (
            <Link
              to="/contact"
              className={`${styles.ctaBtn} ${isBookingHidden ? styles.ctaHidden : ''}`}
              onClick={closeAllMenus}
            >
              Book Consultation
            </Link>
          )}

          <button
            type="button"
            className={styles.menuToggle}
            onClick={toggleMobileMenu}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* ── SERVICES MEGA-MENU (Global Centered Below Header) ── */}
      <AnimatePresence>
        {isServicesOpen && (
          <div
            className={styles.megaMenuContainer}
            onMouseEnter={() => handleMouseEnter('services')}
            onMouseLeave={handleMouseLeave}
          >
            <motion.div
              className={styles.megaMenuPanel}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className={styles.megaGrid}>
                {menuGroups.map((group) => (
                  <div key={group.key}>
                    <Link to={group.href} className={styles.megaCategory} onClick={closeAllMenus}>
                      {group.title}
                    </Link>
                    {group.items.map((item) => (
                      <Link
                        key={item.href}
                        to={item.href}
                        className={styles.megaLink}
                        onClick={closeAllMenus}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
              <div className={styles.megaFooter}>
                <Link to="/services" className={styles.megaFooterLink} onClick={closeAllMenus}>
                  See all treatments
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <Link to="/gallery" className={styles.megaFooterLink} onClick={closeAllMenus}>
                  Smile gallery
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Mobile Navigation Drawer ──────────────────────── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            className={styles.mobileDrawer}
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className={styles.mobileInner}>
              {mainNavItems.map((item: NavigationItem) => {
                const hasChildren = item.type !== 'link';
                const isExpanded = mobileExpanded === item.id;
                const isCurrentPage = isRouteActive(location.pathname, item.href);

                // Simple top-level link (Home, Contact)
                if (!hasChildren) {
                  return (
                    <Link
                      key={item.id}
                      to={item.href}
                      className={`${styles.mobileNavLink} ${isCurrentPage ? styles.mobileNavLinkActive : ''}`}
                      onClick={closeAllMenus}
                    >
                      <span>{item.label}</span>
                    </Link>
                  );
                }

                // Accordion group for About, Services, Research, Journal
                return (
                  <div key={item.id} className={styles.mobileAccordionGroup}>
                    <button
                      type="button"
                      className={`${styles.mobileAccordionTrigger} ${isCurrentPage ? styles.mobileAccordionTriggerActive : ''}`}
                      onClick={() => setMobileExpanded(isExpanded ? null : item.id)}
                      aria-expanded={isExpanded}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        size={16}
                        className={`${styles.mobileAccordionChevron} ${isExpanded ? styles.mobileAccordionChevronExpanded : ''}`}
                        aria-hidden="true"
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          className={styles.mobileAccordionContent}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        >
                          {/* Overview destination link */}
                          <Link
                            to={item.href}
                            className={styles.mobileOverviewLink}
                            onClick={closeAllMenus}
                          >
                            <span>Explore All {item.label}</span>
                            <ArrowRight size={12} aria-hidden="true" />
                          </Link>

                          {/* Simple dropdown sub-items */}
                          {item.type === 'dropdown' &&
                            item.dropdownItems?.map((sub) => (
                              <Link
                                key={sub.label}
                                to={sub.href}
                                className={styles.mobileSubLink}
                                onClick={closeAllMenus}
                              >
                                <span>{sub.label}</span>
                                <ChevronRight
                                  size={13}
                                  className="text-gold-accent/60"
                                  aria-hidden="true"
                                />
                              </Link>
                            ))}

                          {item.type === 'mega' &&
                            menuGroups.map((group) => (
                              <div key={group.key} className="mb-2">
                                <Link
                                  to={group.href}
                                  className={styles.mobileSubCategoryTitle}
                                  onClick={closeAllMenus}
                                >
                                  {group.title}
                                </Link>
                                {group.items.map((sub) => (
                                  <Link
                                    key={sub.href}
                                    to={sub.href}
                                    className={styles.mobileSubLink}
                                    onClick={closeAllMenus}
                                  >
                                    <span>{sub.label}</span>
                                    <ChevronRight
                                      size={15}
                                      className="text-gold-accent"
                                      aria-hidden="true"
                                    />
                                  </Link>
                                ))}
                              </div>
                            ))}
                          {item.type === 'mega' && (
                            <Link
                              to="/gallery"
                              className={styles.mobileSubLink}
                              onClick={closeAllMenus}
                            >
                              <span>Smile gallery</span>
                              <ChevronRight
                                size={15}
                                className="text-gold-accent"
                                aria-hidden="true"
                              />
                            </Link>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}

              {/* Mobile Contact & Booking Actions */}
              <div className={styles.mobileContactRow}>
                <a href={formatPhoneLink(siteConfig.phone)} className={styles.mobileContactBtn}>
                  <Phone size={12} aria-hidden="true" />
                  <span>Call Clinic</span>
                </a>
                <a
                  href={formatWhatsAppLink(siteConfig.whatsapp, siteConfig.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.mobileContactBtn}
                >
                  <span>WhatsApp</span>
                </a>
              </div>

              {!isContact && (
                <Link to="/contact" className={styles.mobileCtaBtn} onClick={closeAllMenus}>
                  <span>Book Consultation</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
