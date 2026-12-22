export interface ScholarlyWorkItem {
  id: string;
  title: string;
  slug: string;
  journal: string;
  publicationDate: string;
  year: string;
  category: 'pediatric-preventive' | 'orthodontics' | 'behavioral-dentistry' | 'aesthetic' | 'biomimetic' | 'oral-surgery' | 'prosthodontics' | 'implantology' | 'clinical-case';
  categoryLabel: string;
  authors: string[];
  leadAuthor: string;
  abstract: string;
  doi?: string;
  doiUrl?: string;
  pdfUrl?: string;
  citations: {
    apa: string;
    bibtex: string;
    harvard: string;
  };
  isFeatured?: boolean;
  order: number;
}

export interface AcademicHonorItem {
  id: string;
  title: string;
  awardType: 'gold-medal' | 'degree' | 'clinical-distinction' | 'fellowship' | 'presentation-award';
  awardTypeLabel: string;
  institution: string;
  year: string;
  citation: string;
  credentialDocUrl?: string;
  badge: string;
  order: number;
}

export const fallbackScholarlyWorks: ScholarlyWorkItem[] = [
  {
    id: 'paper-enamel-defects-2026',
    title: 'Enamel Defects Among Orphanage Children: A Multi-Country Case–Control Study',
    slug: 'enamel-defects-among-orphanage-children-multi-country-case-control-study',
    journal: 'International Dental Journal (Elsevier / FDI World Dental Federation)',
    publicationDate: '2026-02-01',
    year: '2026',
    category: 'pediatric-preventive',
    categoryLabel: 'Pediatric & Preventive Dentistry',
    authors: [
      'Heba Jafar Sabbagh',
      'Mohammed Jamal Barry',
      'Ola B. Al-Batayneh',
      'Yazeed Thamer Alshobaili',
      'Sarah Lutf Sennain',
      'Nuraldeen Maher Al-Khanati',
      'Basma Mahmoud Nagi',
      'Sarah Al-Rai',
      'Nouran Nabil',
      'Randa Yassin',
      'Maryam Quritum',
      'Nada Atef Ahmed Aboushady',
      'Muhammad Hassan',
      'Siddiq Yousufi',
      'Nagwa Mohamed Ali Khattab',
      'Yousef S. Khader',
      'Shahd Abushgair',
      'Dunia Taha',
      'Ghina Arnabeh',
      'Iman Elareibi',
      'Sarah Fakron',
      'Alaa Saleh Al Jameel',
      'Sara M. Bagher',
      'Heba M. Elkhodary',
      'Rana A. Alamoudi',
    ],
    leadAuthor: 'Heba Jafar Sabbagh',
    abstract:
      'Background: Enamel defects, including Molar Incisor Hypomineralisation (MIH) and Hypomineralised Second Primary Molars (HSPM), present significant clinical challenges due to tooth sensitivity, rapid caries progression, and aesthetic compromise. Objective: To evaluate and compare the prevalence, distribution, and chronological patterns of developmental enamel defects among orphanage children versus matched parental-care controls across six countries (Saudi Arabia, Egypt, Yemen, Syria, Jordan, and Pakistan). Methods: A multinational matched case–control study assessing dental and enamel status in institutionalized children and school-based controls using standardized clinical criteria. Results: Orphanage children demonstrated a significantly elevated prevalence of enamel defects and MIH in permanent first molars (39.9% vs. 29.8%, p < 0.01) and HSPM in primary dentition (15.4% vs. 7.9%, p < 0.001) compared with children living with both parents. Chronological analysis revealed that earlier-developing teeth were more severely affected, supporting the biological plausibility of early-life physiological deprivation, nutritional imbalance, and chronic stress as systemic risk factors for disrupted amelogenesis. Conclusion: Orphanage children carry a disproportionately higher burden of developmental enamel defects. The findings advocate for targeted public health initiatives, early epidemiological screening, and preventative remineralisation protocols in institutionalized pediatric populations.',
    doi: '10.1016/j.identj.2025.109286',
    doiUrl: 'https://doi.org/10.1016/j.identj.2025.109286',
    pdfUrl: 'https://www.sciencedirect.com/science/article/pii/S0020653925085697',
    citations: {
      apa: 'Sabbagh, H. J., Barry, M. J., Al-Batayneh, O. B., Alshobaili, Y. T., Sennain, S. L., Al-Khanati, N. M., Nagi, B. M., Al-Rai, S., Nabil, N., Yassin, R., Quritum, M., Aboushady, N. A. A., Hassan, M., Yousufi, S., Khattab, N. M. A., Khader, Y. S., Abushgair, S., Taha, D., Arnabeh, G., … Alamoudi, R. A. (2026). Enamel defects among orphanage children: A multi-country case–control study. International Dental Journal, 76(1), 109286. https://doi.org/10.1016/j.identj.2025.109286',
      bibtex: `@article{sabbagh2026enamel,\n  title={Enamel Defects Among Orphanage Children: A Multi-Country Case--Control Study},\n  author={Sabbagh, Heba Jafar and Barry, Mohammed Jamal and Al-Batayneh, Ola B and Alshobaili, Yazeed Thamer and Sennain, Sarah Lutf and Al-Khanati, Nuraldeen Maher and Nagi, Basma Mahmoud and Al-Rai, Sarah and Nabil, Nouran and Yassin, Randa and Quritum, Maryam and Aboushady, Nada Atef Ahmed and Hassan, Muhammad and Yousufi, Siddiq and Khattab, Nagwa Mohamed Ali and Khader, Yousef S and Abushgair, Shahd and Taha, Dunia and Arnabeh, Ghina and Elareibi, Iman and Fakron, Sarah and Al Jameel, Alaa Saleh and Bagher, Sara M and Elkhodary, Heba M and Alamoudi, Rana A},\n  journal={International Dental Journal},\n  volume={76},\n  number={1},\n  pages={109286},\n  year={2026},\n  publisher={Elsevier},\n  doi={10.1016/j.identj.2025.109286},\n  url={https://www.sciencedirect.com/science/article/pii/S0020653925085697}\n}`,
      harvard: 'Sabbagh, H.J., Barry, M.J., Al-Batayneh, O.B., Alshobaili, Y.T., Sennain, S.L., Al-Khanati, N.M., Nagi, B.M., Al-Rai, S., Nabil, N., Yassin, R., Quritum, M., Aboushady, N.A.A., Hassan, M., Yousufi, S., Khattab, N.M.A., Khader, Y.S., Abushgair, S., Taha, D., Arnabeh, G., Elareibi, I., Fakron, S., Al Jameel, A.S., Bagher, S.M., Elkhodary, H.M. and Alamoudi, R.A., 2026. Enamel defects among orphanage children: A multi-country case–control study. International Dental Journal, 76(1), p.109286.',
    },
    isFeatured: true,
    order: 1,
  },
  {
    id: 'paper-malocclusion-2026',
    title: 'Diagnostic Approach of Dental Professionals Toward Malocclusion Types in Pakistan: A Cross-Sectional Study',
    slug: 'diagnostic-approach-dental-professionals-malocclusion-types-pakistan',
    journal: 'Link Medical Journal of Health and Community Research (LMJHCR)',
    publicationDate: '2026-06-30',
    year: '2026',
    category: 'orthodontics',
    categoryLabel: 'Orthodontics & Malocclusion Diagnosis',
    authors: [
      'Dr. Abdulraheem Qureshi (Fatima Jinnah Dental College)',
      'Dr. Muhammad Hassan (Rehman College of Dentistry, Peshawar)',
      'Dr. Pavan Kumar (Health Services Academy, Islamabad)',
      'Dr. Zoyia Ahsan (Consultant Orthodontist)',
      'Dr. Muhammad Farrukh (Margalla Institute of Health Sciences)',
      'Dr. Aiman Alam (Dow Dental College, Karachi)',
    ],
    leadAuthor: 'Dr. Muhammad Hassan',
    abstract:
      'Background: Malocclusion assessment by dental practitioners is critical for recognizing dental and skeletal discrepancies and facilitating appropriate orthodontic referral. Evidence regarding diagnostic practices and perceived barriers among practitioners in Pakistan remains limited. Objective: To describe dental practitioners’ self-reported malocclusion-classification approaches, diagnostic practices, confidence, barriers, training needs, and referral practices. Methods: This descriptive analytical cross-sectional online survey included 200 clinically active dental practitioners recruited through convenience sampling in Pakistan from September 2025 to January 2026. Data were collected using an investigator-developed, expert-reviewed questionnaire and analyzed using frequencies, percentages, Wilson 95% confidence intervals, Pearson chi-square tests, and conditional Monte Carlo exact tests. Results: Angle’s dental classification was the principal approach for 43.5% of respondents, while 38.0% combined dental and skeletal classification. Combined clinical examination and diagnostic records were reported by 47.5%, and 68.5% recorded overjet and overbite. Awareness of functional and aesthetic implications was reported by 90.0%, but diagnostic confidence was 50.0%. Lack of radiographic facilities was the most frequent barrier (28.0%). Early referral was supported by 92.0%, and 75.0% favored national diagnostic guidelines. Conclusion: Respondents reported high awareness but variable diagnostic practices, limited confidence, and significant resource and training needs. The study underscores the necessity of institutional continuing education and standardized national referral pathways.',
    doi: '10.61919/fzqyk590',
    doiUrl: 'https://doi.org/10.61919/fzqyk590',
    pdfUrl: 'https://linkmjhcr.com/index.php/lmj/article/download/257/246',
    citations: {
      apa: 'Qureshi, A., Hassan, M., Kumar, P., Ahsan, Z., Farrukh, M., & Alam, A. (2026). Diagnostic approach of dental professionals toward malocclusion types in Pakistan: A cross-sectional study. Link Medical Journal of Health and Community Research, 1–9. https://doi.org/10.61919/fzqyk590',
      bibtex: `@article{qureshi2026diagnostic,\n  title={Diagnostic Approach of Dental Professionals Toward Malocclusion Types in Pakistan: A Cross-Sectional Study},\n  author={Qureshi, Abdulraheem and Hassan, Muhammad and Kumar, Pavan and Ahsan, Zoyia and Farrukh, Muhammad and Alam, Aiman},\n  journal={Link Medical Journal of Health and Community Research},\n  volume={1},\n  pages={1--9},\n  year={2026},\n  doi={10.61919/fzqyk590},\n  url={https://linkmjhcr.com/index.php/lmj/article/view/257}\n}`,
      harvard: 'Qureshi, A., Hassan, M., Kumar, P., Ahsan, Z., Farrukh, M. and Alam, A., 2026. Diagnostic approach of dental professionals toward malocclusion types in Pakistan: A cross-sectional study. Link Medical Journal of Health and Community Research, pp.1-9.',
    },
    isFeatured: true,
    order: 1,
  },
  {
    id: 'paper-chairside-challenges-2026',
    title: 'Chairside Challenges in Dentistry: Experiences of Dental Students and Clinicians in Managing Anxious and Uncooperative Patients',
    slug: 'chairside-challenges-dentistry-managing-anxious-uncooperative-patients',
    journal: 'Online Journal of Dentistry & Oral Health (OJDOH), Iris Publishers',
    publicationDate: '2026-03-10',
    year: '2026',
    category: 'behavioral-dentistry',
    categoryLabel: 'Behavioral Dentistry & Patient Care',
    authors: [
      'Muhammad Aamir Sardar',
      'Qazi Jawad Hayat',
      'Muhammad Abbas Yahya',
      'Ziad Khan',
      'Dr. Muhammad Hassan',
      'Asra Hayat',
    ],
    leadAuthor: 'Dr. Muhammad Hassan',
    abstract:
      'Background: Dental anxiety and uncooperative patient behaviors pose significant clinical hurdles for dental trainees and practicing clinicians, directly impacting operative precision, clinical stress, and patient satisfaction. Objective: To evaluate self-reported chairside challenges, physiological and emotional stress responses, intuitive vs. evidence-based behavioral management techniques, and institutional support mechanisms. Methods: A descriptive cross-sectional and qualitative investigation evaluating dental students, house officers, and clinical practitioners managing pediatric and adult dental anxiety. Results: Clinicians identified patient non-cooperation as a major source of chairside stress and procedural fatigue. While intuitive reassurance, active listening, and empathetic communication were universal first-line approaches, formalized behavioral management techniques (such as tell-show-do, distraction protocols, and desensitization) were underutilized due to limited simulation training. Junior clinicians reported reluctance to escalate acute chairside distress to faculty supervisors due to institutional hierarchy. Conclusion: Enhancing dental education with experiential simulation, chairside behavioral debriefings, and psychological management protocols is essential to cultivate clinician resilience and deliver empathetic, minimally stressful patient experiences.',
    doi: 'OJDOH.MS.ID.000723',
    doiUrl: 'https://irispublishers.com/ojdoh/pdf/OJDOH.MS.ID.000723.pdf',
    pdfUrl: 'https://irispublishers.com/ojdoh/pdf/OJDOH.MS.ID.000723.pdf',
    citations: {
      apa: 'Sardar, M. A., Hayat, Q. J., Yahya, M. A., Khan, Z., Hassan, M., & Hayat, A. (2026). Chairside challenges in dentistry: Experiences of dental students and clinicians in managing anxious and uncooperative patients. Online Journal of Dentistry & Oral Health, 7(3), 1–7.',
      bibtex: `@article{sardar2026chairside,\n  title={Chairside Challenges in Dentistry: Experiences of Dental Students and Clinicians in Managing Anxious and Uncooperative Patients},\n  author={Sardar, Muhammad Aamir and Hayat, Qazi Jawad and Yahya, Muhammad Abbas and Khan, Ziad and Hassan, Muhammad and Hayat, Asra},\n  journal={Online Journal of Dentistry & Oral Health},\n  volume={7},\n  number={3},\n  pages={1--7},\n  year={2026},\n  publisher={Iris Publishers},\n  url={https://irispublishers.com/ojdoh/pdf/OJDOH.MS.ID.000723.pdf}\n}`,
      harvard: 'Sardar, M.A., Hayat, Q.J., Yahya, M.A., Khan, Z., Hassan, M. and Hayat, A., 2026. Chairside challenges in dentistry: Experiences of dental students and clinicians in managing anxious and uncooperative patients. Online Journal of Dentistry & Oral Health, 7(3), pp.1-7.',
    },
    isFeatured: true,
    order: 2,
  },
];

/** Empty until the doctor adds awards he can show proof of. */
export const fallbackAcademicHonors: AcademicHonorItem[] = [];

export const researchCategories = [
  { key: 'all', label: 'All Publications' },
  { key: 'pediatric-preventive', label: 'Pediatric & Preventive Dentistry' },
  { key: 'orthodontics', label: 'Orthodontics & Diagnosis' },
  { key: 'behavioral-dentistry', label: 'Patient Care & Behavior' },
  { key: 'aesthetic', label: 'Aesthetic Dentistry' },
  { key: 'biomimetic', label: 'Biomimetic Restoration' },
  { key: 'oral-surgery', label: 'Oral Surgery' },
  { key: 'implantology', label: 'Implantology' },
  { key: 'prosthodontics', label: 'Prosthodontics' },
];
