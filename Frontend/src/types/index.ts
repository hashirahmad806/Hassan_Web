export interface NavLink {
  label: string;
  href: string;
}

export interface SubMenuItem {
  label: string;
  href: string;
  description?: string;
  tag?: string;
}

export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  type: 'link' | 'dropdown' | 'mega';
  dropdownItems?: SubMenuItem[];
}

export interface Treatment {
  id: string;
  title: string;
  description: string;
}

export interface JourneyStep {
  step: number;
  title: string;
  description: string;
}

export interface DoctorProfile {
  name: string;
  title: string;
  rating: number;
  experienceLabel: string;
  quote: string;
  imageAlt: string;
}

export interface AppointmentFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  service: string;
  preferredDate: string;
  message?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  beforeAlt: string;
  afterAlt: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  duration: string;
  priceFrom: string;
  icon: string;
}
