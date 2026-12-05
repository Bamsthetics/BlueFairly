export type User = {
  name: string;
  email: string;
  isSubscribed: boolean;
  purchasedBooks: string[];
};

export type Chapter = {
  id: number;
  title: string;
  isFree: boolean;
  content: string;
  chapterNumber?: number;
  contentHtml?: string;
  thumbnailR2Key?: string | null;
  thumbnailUrl?: string | null;
  iconR2Key?: string | null;
  iconUrl?: string | null;
};

export type Book = {
  id: string;
  slug?: string;
  title: string;
  author: string;
  genre: string;
  color: string;
  accentText?: string;
  /** Add your book cover image path or URL here later (e.g. "/assets/covers/one-pound.jpg") */
  coverImage?: string;
  coverR2Key?: string | null;
  pdfR2Key?: string | null;
  hasPdf?: boolean;
  price: number;
  priceNgn?: number;
  isPremium?: boolean;
  publishedAt?: string | null;
  description: string;
  chapters: Chapter[];
  delay: number;
};

export const books: Book[] = [
  {
    id: "1",
    title: "One Pound — The New Country",
    author: "Julia Smith",
    genre: "Historical",
    color: "from-[#E6D5C3] to-[#C29E7C]",
    coverImage: "",
    price: 12.99,
    delay: 0,
    description:
      "A sweeping story of courage, belonging, and quiet resilience as two brothers navigate an unfamiliar land with nothing but hope and a single coin between them.",
    chapters: [
      {
        id: 1,
        title: "Chapter 1: Dust on the Red Road",
        isFree: true,
        content:
          "The afternoon heat rose from the red earth in shimmering waves, blurring the horizon where the new settlement met the sky.\n\nSamuel tightened his grip on his younger brother's hand as the wagon rolled past the timber gate. In his coat pocket rested a single silver coin—all that remained of their passage and their father's promise.\n\nWhatever waited beyond the bend, they would face it together, barefoot if they must, until the new country learned their names."
      },
      {
        id: 2,
        title: "Chapter 2: The Harbor Ledger",
        isFree: false,
        content:
          "At dawn the harbor clerk opened his ink-stained ledger, calling out names that echoed across the wooden pier."
      },
      {
        id: 3,
        title: "Chapter 3: Lanterns at Dusk",
        isFree: false,
        content:
          "Rain swept over the tin roofs just as the first lanterns were lit along the market square."
      }
    ]
  },
  {
    id: "2",
    title: "Unmasking Sheila",
    author: "Julia Smith",
    genre: "Dark Romance",
    color: "from-[#2A231E] to-[#120E0C]",
    accentText: "text-amber-100",
    coverImage: "",
    price: 11.99,
    delay: 0.08,
    description:
      "Behind a gilded Venetian mask lies a web of unspoken truths, dangerous alliances, and a heart guarded by secrets too heavy to confess.",
    chapters: [
      {
        id: 1,
        title: "Chapter 1: The Gilded Mask",
        isFree: true,
        content:
          "Gold filigree caught the candlelight as Sheila stepped onto the marble terrace, her eyes unreadable behind the painted mask.\n\nEvery guest in the grand salon believed they knew the woman behind the alias, yet none suspected why she had returned to the estate after seven silent winters.\n\nWhen Julian crossed the room and spoke her real name in a whisper only she could hear, the music seemed to vanish altogether."
      },
      {
        id: 2,
        title: "Chapter 2: Velvet & Glass",
        isFree: false,
        content:
          "A single invitation slipped beneath her door at midnight, sealed in dark wax with no signature."
      },
      {
        id: 3,
        title: "Chapter 3: Midnight Confession",
        isFree: false,
        content:
          "By the time the clock struck twelve, the masquerade had ended—and the real reckoning had begun."
      }
    ]
  },
  {
    id: "3",
    title: "Borderline Beautiful",
    author: "Julia Smith",
    genre: "Emotional",
    color: "from-[#F0D9D5] to-[#D48C86]",
    coverImage: "",
    price: 10.99,
    delay: 0.16,
    description:
      "An intimate, razor-sharp portrait of ambition, artistic obsession, and the fragile line between who we pretend to be and who we truly love.",
    chapters: [
      {
        id: 1,
        title: "Chapter 1: Crimson & Ink",
        isFree: true,
        content:
          "Neon light spilled across the studio floor, turning every unfinished canvas into a confession.\n\nClara wiped charcoal from her fingertips and stared at the portrait on the wall—a face half in shadow, half in brilliant vermilion. People called her fearless, though her hands still trembled whenever the gallery doors swung open.\n\nTonight, the critic who had once dismantled her work in print was standing in the front row."
      },
      {
        id: 2,
        title: "Chapter 2: Gallery Lights",
        isFree: false,
        content:
          "Champagne glasses clinked softly while whispers traveled from frame to frame."
      },
      {
        id: 3,
        title: "Chapter 3: Unfinished Edges",
        isFree: false,
        content:
          "Rain tapped against the skylight as the studio emptied, leaving only two silhouettes beside the easel."
      }
    ]
  },
  {
    id: "4",
    title: "The Hangman and The Queen",
    author: "Julia Smith",
    genre: "Assassin Fiction",
    color: "from-[#222B3D] to-[#0F1523]",
    accentText: "text-slate-100",
    coverImage: "",
    price: 14.99,
    delay: 0.24,
    description:
      "In the shadow-ruled kingdom of Egothorn, a disgraced executioner and a ruthless sovereign forge an impossible pact that could shatter the throne.",
    chapters: [
      {
        id: 1,
        title: "Chapter 1: Oath of Egothorn",
        isFree: true,
        content:
          "Snow drifted silently across the obsidian battlements of Egothorn, settling on the iron clasp of Kieran's cloak.\n\nHe had sworn never to enter the throne room again—not after the winter purge that cost him his honor and his name. Yet the royal seal pressed into his palm left no room for refusal.\n\nAt the far end of the hall, the Queen waited beside the hearth, her crown catching the firelight like drawn steel."
      },
      {
        id: 2,
        title: "Chapter 2: Crown of Ashes",
        isFree: false,
        content:
          "The northern envoy never reached the gate; only his riderless horse returned through the fog."
      },
      {
        id: 3,
        title: "Chapter 3: Silver Blade",
        isFree: false,
        content:
          "Beneath the cathedral vaults, old loyalties were weighed against a single desperate promise."
      }
    ]
  }
];
