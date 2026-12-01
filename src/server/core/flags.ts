const FLAGS: Record<string, string> = {
  german: '🇩🇪', french: '🇫🇷', spanish: '🇪🇸', italian: '🇮🇹', portuguese: '🇵🇹',
  dutch: '🇳🇱', swedish: '🇸🇪', norwegian: '🇳🇴', danish: '🇩🇰', finnish: '🇫🇮',
  icelandic: '🇮🇸', estonian: '🇪🇪', latvian: '🇱🇻', lithuanian: '🇱🇹', polish: '🇵🇱',
  czech: '🇨🇿', slovak: '🇸🇰', hungarian: '🇭🇺', romanian: '🇷🇴', bulgarian: '🇧🇬',
  greek: '🇬🇷', turkish: '🇹🇷', russian: '🇷🇺', ukrainian: '🇺🇦', croatian: '🇭🇷',
  serbian: '🇷🇸', slovenian: '🇸🇮', irish: '🇮🇪', welsh: '🏴', japanese: '🇯🇵',
  korean: '🇰🇷', chinese: '🇨🇳', mandarin: '🇨🇳', cantonese: '🇭🇰', vietnamese: '🇻🇳',
  thai: '🇹🇭', indonesian: '🇮🇩', malay: '🇲🇾', tagalog: '🇵🇭', filipino: '🇵🇭',
  hindi: '🇮🇳', bengali: '🇧🇩', urdu: '🇵🇰', arabic: '🇸🇦', hebrew: '🇮🇱',
  persian: '🇮🇷', farsi: '🇮🇷', swahili: '🇰🇪', afrikaans: '🇿🇦', english: '🇬🇧',
};

export const flagFor = (language: string): string => {
  const key = language.toLowerCase().split(/[\s(/,-]/)[0] ?? '';
  return FLAGS[key] ?? '🌍';
};
