// Catholic funeral hymns.
//
// Each hymn has either:
//   words: { credit, verses: [...], refrain? }   full public-domain text, printed in booklets
// or:
//   copyright: "..."                             words still under copyright; booklets print
//                                                the credit and a licensing note instead.
// Verses use "\n" between lines. `firstLine` is shown when the full words can't be printed.
window.hymns = [
  {
    title: "On Eagle's Wings",
    youtube: "https://www.youtube.com/watch?v=d6E-Mw1fnzE",
    description: "A popular hymn of comfort and hope, based on Psalm 91.",
    theme: ["comfort", "hope", "protection"],
    firstLine: "You who dwell in the shelter of the Lord",
    copyright: "Words and music: Jan Michael Joncas, © 1979 OCP"
  },
  {
    title: "Amazing Grace",
    youtube: "https://www.youtube.com/watch?v=YXd-FyGMVto",
    description: "A classic hymn of grace and mercy, beloved across denominations.",
    theme: ["grace", "mercy", "redemption"],
    firstLine: "Amazing grace, how sweet the sound",
    words: {
      credit: "Words: John Newton (1779); last verse anonymous (19th century)",
      verses: [
        "Amazing grace! how sweet the sound\nThat saved a wretch like me!\nI once was lost, but now am found,\nWas blind, but now I see.",
        "'Twas grace that taught my heart to fear,\nAnd grace my fears relieved;\nHow precious did that grace appear\nThe hour I first believed!",
        "Through many dangers, toils and snares\nI have already come;\n'Tis grace hath brought me safe thus far,\nAnd grace will lead me home.",
        "The Lord has promised good to me,\nHis word my hope secures;\nHe will my shield and portion be\nAs long as life endures.",
        "When we've been there ten thousand years,\nBright shining as the sun,\nWe've no less days to sing God's praise\nThan when we'd first begun."
      ]
    }
  },
  {
    title: "Be Not Afraid",
    youtube: "https://www.youtube.com/watch?v=RF0DIpFOoBg",
    description: "Faith in God's presence and protection during difficult times.",
    theme: ["courage", "faith", "protection"],
    firstLine: "You shall cross the barren desert",
    copyright: "Words and music: Bob Dufford, SJ, © 1975 Robert J. Dufford, SJ, and OCP"
  },
  {
    title: "How Great Thou Art",
    youtube: "https://www.youtube.com/watch?v=LSVfgo8kMns",
    description: "A majestic hymn praising God's creation and salvation.",
    theme: ["praise", "creation", "salvation"],
    firstLine: "O Lord my God, when I in awesome wonder",
    copyright: "English words: Stuart K. Hine, © 1949, 1953 The Stuart K. Hine Trust"
  },
  {
    title: "It Is Well With My Soul",
    youtube: "https://www.youtube.com/watch?v=Eg5O2y1UXw4",
    description: "A hymn of peace and acceptance in the face of suffering.",
    theme: ["peace", "acceptance", "comfort"],
    firstLine: "When peace like a river attendeth my way",
    words: {
      credit: "Words: Horatio G. Spafford (1873)",
      refrain: "It is well with my soul,\nIt is well, it is well with my soul.",
      verses: [
        "When peace, like a river, attendeth my way,\nWhen sorrows like sea billows roll;\nWhatever my lot, Thou hast taught me to say,\nIt is well, it is well with my soul.",
        "Though Satan should buffet, though trials should come,\nLet this blest assurance control,\nThat Christ has regarded my helpless estate,\nAnd hath shed His own blood for my soul.",
        "My sin, oh, the bliss of this glorious thought!\nMy sin, not in part but the whole,\nIs nailed to the cross, and I bear it no more,\nPraise the Lord, praise the Lord, O my soul!",
        "And Lord, haste the day when my faith shall be sight,\nThe clouds be rolled back as a scroll;\nThe trump shall resound, and the Lord shall descend,\nEven so, it is well with my soul."
      ]
    }
  },
  {
    title: "The Lord's My Shepherd",
    youtube: "https://www.youtube.com/watch?v=s3hNZT6ddJg",
    description: "A setting of Psalm 23, expressing trust in God's care.",
    theme: ["trust", "comfort", "guidance"],
    firstLine: "The Lord's my shepherd, I'll not want",
    words: {
      credit: "Words: Psalm 23, Scottish Psalter (1650)",
      verses: [
        "The Lord's my shepherd, I'll not want;\nHe makes me down to lie\nIn pastures green; He leadeth me\nThe quiet waters by.",
        "My soul He doth restore again,\nAnd me to walk doth make\nWithin the paths of righteousness,\nE'en for His own name's sake.",
        "Yea, though I walk in death's dark vale,\nYet will I fear none ill;\nFor Thou art with me, and Thy rod\nAnd staff me comfort still.",
        "My table Thou hast furnishèd\nIn presence of my foes;\nMy head Thou dost with oil anoint,\nAnd my cup overflows.",
        "Goodness and mercy all my life\nShall surely follow me;\nAnd in God's house for evermore\nMy dwelling-place shall be."
      ]
    }
  },
  {
    title: "Abide With Me",
    youtube: "https://www.youtube.com/watch?v=PzmvagnGTYY",
    description: "A prayer for God's presence in life and death.",
    theme: ["presence", "comfort", "prayer"],
    firstLine: "Abide with me, fast falls the eventide",
    words: {
      credit: "Words: Henry Francis Lyte (1847)",
      verses: [
        "Abide with me; fast falls the eventide;\nThe darkness deepens; Lord, with me abide.\nWhen other helpers fail and comforts flee,\nHelp of the helpless, O abide with me.",
        "Swift to its close ebbs out life's little day;\nEarth's joys grow dim; its glories pass away;\nChange and decay in all around I see;\nO Thou who changest not, abide with me.",
        "I need Thy presence every passing hour;\nWhat but Thy grace can foil the tempter's power?\nWho, like Thyself, my guide and stay can be?\nThrough cloud and sunshine, Lord, abide with me.",
        "I fear no foe, with Thee at hand to bless;\nIlls have no weight, and tears no bitterness.\nWhere is death's sting? Where, grave, thy victory?\nI triumph still, if Thou abide with me.",
        "Hold Thou Thy cross before my closing eyes;\nShine through the gloom and point me to the skies.\nHeaven's morning breaks, and earth's vain shadows flee;\nIn life, in death, O Lord, abide with me."
      ]
    }
  },
  {
    title: "Nearer My God to Thee",
    youtube: "https://www.youtube.com/watch?v=WyxXGdG3-Io",
    description: "A hymn of drawing closer to God in times of need.",
    theme: ["closeness", "comfort", "faith"],
    firstLine: "Nearer, my God, to Thee, nearer to Thee",
    words: {
      credit: "Words: Sarah Flower Adams (1841)",
      verses: [
        "Nearer, my God, to Thee, nearer to Thee!\nE'en though it be a cross that raiseth me,\nStill all my song shall be,\nNearer, my God, to Thee;\nNearer, my God, to Thee, nearer to Thee!",
        "Though like the wanderer, the sun gone down,\nDarkness be over me, my rest a stone;\nYet in my dreams I'd be\nNearer, my God, to Thee;\nNearer, my God, to Thee, nearer to Thee!",
        "There let the way appear, steps unto heaven;\nAll that Thou sendest me, in mercy given;\nAngels to beckon me\nNearer, my God, to Thee;\nNearer, my God, to Thee, nearer to Thee!",
        "Then, with my waking thoughts bright with Thy praise,\nOut of my stony griefs Bethel I'll raise;\nSo by my woes to be\nNearer, my God, to Thee;\nNearer, my God, to Thee, nearer to Thee!",
        "Or if, on joyful wing cleaving the sky,\nSun, moon, and stars forgot, upward I fly,\nStill all my song shall be,\nNearer, my God, to Thee;\nNearer, my God, to Thee, nearer to Thee!"
      ]
    }
  }
];
