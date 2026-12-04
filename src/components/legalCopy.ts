export const topics = ['privacy', 'terms', 'ip'] as const
export type LegalTopic = typeof topics[number]
export const legalCopy = {
  en: {
    privacy: ['Privacy policy', 'RepoBench uses no analytics or tracking cookies and operates no backend that collects visitor data. Search and filtering run in your browser. Only your language and theme preferences are saved in localStorage.', 'Shared URLs may include your search, filters and selected review. Hosting providers handle page requests under their own privacy policies. GitHub Pages logs visitor IP addresses for security.'],
    terms: ['Terms of use', 'Install, Conditional, Skip and Reference are editorial judgments. Reviews and setup commands are provided as-is, without warranty.', 'Before running third-party code, review the upstream license, inspect commands and dependencies, and assess the security risks for your environment. You are responsible for what you run.'],
    ip: ['Intellectual property', 'RepoBench publishes independent engineering reviews and has no affiliation with the projects listed. Repository names, trademarks and upstream code belong to their respective owners. The MIT License covers RepoBench source code.', 'Metadata identifies the projects under review. Verdicts are editorial commentary. Limited quotations are used for technical criticism and review where fair use or other applicable law permits.', 'For a correction or removal, open a GitHub Issue with the entry URL, the disputed material and the requested change. Issues are public.'],
    request: 'Request a correction or removal on GitHub',
  },
  si: {
    privacy: ['පෞද්ගලිකත්ව ප්‍රතිපත්තිය', 'RepoBench තුළ analytics හෝ tracking cookies භාවිත කරන්නේ නැහැ. අමුත්තන්ගේ දත්ත රැස් කරන backend එකක් ද නැහැ. සෙවීම සහ පෙරීම ඔබේ browser එක තුළ සිදු වෙනවා. localStorage තුළ සුරකින්නේ භාෂාව සහ theme එක පිළිබඳ ඔබේ තේරීම් පමණයි.', 'ඔබ share කරන URL එකේ සෙවුම, පෙරහන් සහ තෝරාගත් review එක ඇතුළත් විය හැකියි. Hosting සේවාවලට ඒවායේම privacy policies අදාළයි. GitHub Pages ආරක්ෂාව සඳහා අමුත්තන්ගේ IP addresses සටහන් කරනවා.'],
    terms: ['භාවිත කොන්දේසි', 'Install, Conditional, Skip සහ Reference යනු සංස්කාරක අදහස්. Reviews සහ setup commands කිසිදු වගකීමක් හෝ සහතිකයක් නොමැතිව පවතින ආකාරයෙන්ම ලබා දෙනවා.', 'Third-party code ධාවනය කිරීමට පෙර upstream license එක, commands සහ dependencies පරීක්ෂා කර ඔබේ පද්ධතියට ඇති ආරක්ෂක අවදානම් තක්සේරු කරන්න. ධාවනය කරන code සඳහා වගකීම ඔබ සතුයි.'],
    ip: ['බුද්ධිමය දේපළ', 'RepoBench ස්වාධීන ඉංජිනේරු සමාලෝචන පළ කරනවා. ලැයිස්තුගත ව්‍යාපෘති සමඟ නිල සම්බන්ධයක් නැහැ. Repository නම්, වෙළඳ ලකුණු සහ upstream code අදාළ හිමිකරුවන් සතුයි. RepoBench source code සඳහා MIT License එක අදාළයි.', 'Metadata මගින් සමාලෝචනය කරන ව්‍යාපෘතිය හඳුන්වනවා. Verdicts යනු සංස්කාරක අදහස්. තාක්ෂණික විවේචනය සහ සමාලෝචනය සඳහා කෙටි උපුටා ගැනීම් භාවිත කරන්නේ fair use හෝ අදාළ නීතියෙන් අවසර ඇති විටයි.', 'නිවැරදි කිරීමක් හෝ ඉවත් කිරීමක් ඉල්ලීමට entry URL එක, අදාළ කොටස සහ අවශ්‍ය වෙනස සමඟ GitHub Issue එකක් විවෘත කරන්න. Issues පොදු බව සලකන්න.'],
    request: 'නිවැරදි කිරීමක් හෝ ඉවත් කිරීමක් GitHub හරහා ඉල්ලන්න',
  },
}
