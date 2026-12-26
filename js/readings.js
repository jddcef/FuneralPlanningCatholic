// Comprehensive Catholic funeral readings, categorized and tagged with themes
//
// Text: Douay-Rheims Bible, American Edition of 1899 (public domain), copied from
// https://ebible.org/engDRA/ . Left out: psalm headings and the Hebrew letters in
// Lamentations. Corrected: two scanning errors ("ford" for "Lord", "joyfull").
//
// `ref` uses the verse numbers of today's lectionaries and must name exactly the verses
// in `text`, because people may read from the booklet. The Douay-Rheims numbers some
// differently: its Psalms 22, 26, 41-42 and 102 are our 23, 27, 42-43 and 103, and its
// 1 Thessalonians 4:12-17 is our 4:13-18.
//
// Psalms also have `response`, the people's response (US Lectionary for Mass, no. 1013),
// and a blank line ("\n\n") in `text` wherever the response is repeated.
window.readings = [
  // First Readings
  {
    id: "first1",
    type: "First Reading",
    title: "Wisdom 3:1-9",
    theme: ["hope", "resurrection", "eternal life"],
    text: "But the souls of the just are in the hand of God, and the torment of death shall not touch them. In the sight of the unwise they seemed to die: and their departure was taken for misery: And their going away from us, for utter destruction: but they are in peace. And though in the sight of men they suffered torments, their hope is full of immortality. Afflicted in few things, in many they shall be well rewarded: because God hath tried them, and found them worthy of himself. As gold in the furnace he hath proved them, and as a victim of a holocaust he hath received them, and in time there shall be respect had to them. The just shall shine, and shall run to and fro like sparks among the reeds. They shall judge nations, and rule over people, and their Lord shall reign for ever. They that trust in him, shall understand the truth: and they that are faithful in love shall rest in him: for grace and peace is to his elect.",
    ref: "Wisdom 3:1-9"
  },
  {
    id: "first2",
    type: "First Reading",
    title: "Job 19:1, 23-27",
    theme: ["hope", "eternal life", "redemption"],
    text: "Then Job answered, and said: Who will grant me that my words may be written? Who will grant me that they may be marked down in a book? With an iron pen and in a plate of lead, or else be graven with an instrument in flint stone. For I know that my Redeemer liveth, and in the last day I shall rise out of the earth. And I shall be clothed again with my skin, and in my flesh I will see my God. Whom I myself shall see, and my eyes shall behold, and not another: this my hope is laid up in my bosom.",
    ref: "Job 19:1, 23-27"
  },
  {
    id: "first3",
    type: "First Reading",
    title: "Isaiah 25:6-9",
    theme: ["feast", "victory", "comfort"],
    text: "And the Lord of hosts shall make unto all people in this mountain, a feast of fat things, a feast of wine, of fat things full of marrow, of wine purified from the lees. And he shall destroy in this mountain the face of the bond with which all people were tied, and the web that he began over all nations. He shall cast death down headlong for ever: and the Lord God shall wipe away tears from every face, and the reproach of his people he shall take away from off the whole earth: for the Lord hath spoken it. And they shall say in that day: Lo, this is our God, we have waited for him, and he will save us: this is the Lord, we have patiently waited for him, we shall rejoice and be joyful in his salvation.",
    ref: "Isaiah 25:6-9"
  },
  {
    id: "first4",
    type: "First Reading",
    title: "Lamentations 3:17-26",
    theme: ["hope", "faith", "patience"],
    text: "And my soul is removed far off from peace, I have forgotten good things. And I said: My end and my hope is perished from the Lord. Remember my poverty, and transgression, the wormwood, and the gall. I will be mindful and remember, and my soul shall languish within me. These things I shall think over in my heart, therefore will I hope. The mercies of the Lord that we are not consumed: because his commiserations have not failed. They are new every morning, great is thy faithfulness. The Lord is my portion, said my soul: therefore will I wait for him. The Lord is good to them that hope in him, to the soul that seeketh him. It is good to wait with silence for the salvation of God.",
    ref: "Lamentations 3:17-26"
  },

  // Psalms
  {
    id: "psalm1",
    type: "Psalm",
    response: "The Lord is my shepherd; there is nothing I shall want.",
    title: "Psalm 23:1-6",
    theme: ["comfort", "trust", "guidance"],
    text: "The Lord ruleth me: and I shall want nothing. He hath set me in a place of pasture. He hath brought me up, on the water of refreshment: He hath converted my soul. He hath led me on the paths of justice, for his own name's sake.\n\nFor though I should walk in the midst of the shadow of death, I will fear no evils, for thou art with me. Thy rod and thy staff, they have comforted me.\n\nThou hast prepared a table before me against them that afflict me. Thou hast anointed my head with oil; and my chalice which inebriateth me, how goodly is it!\n\nAnd thy mercy will follow me all the days of my life. And that I may dwell in the house of the Lord unto length of days.",
    ref: "Psalm 23:1-6"
  },
  {
    id: "psalm2",
    type: "Psalm",
    response: "The Lord is my light and my salvation.",
    title: "Psalm 27:1, 4, 7-9, 13-14",
    theme: ["trust", "light", "courage"],
    text: "The Lord is my light and my salvation, whom shall I fear? The Lord is the protector of my life: of whom shall I be afraid?\n\nOne thing I have asked of the Lord, this will I seek after; that I may dwell in the house of the Lord all the days of my life. That I may see the delight of the Lord, and may visit his temple.\n\nHear, O Lord, my voice, with which I have cried to thee: have mercy on me and hear me. My heart hath said to thee: My face hath sought thee: thy face, O Lord, will I still seek. Turn not away thy face from me; decline not in thy wrath from thy servant. Be thou my helper, forsake me not; do not thou despise me, O God my Saviour.\n\nI believe to see the good things of the Lord in the land of the living. Expect the Lord, do manfully, and let thy heart take courage, and wait thou for the Lord.",
    ref: "Psalm 27:1, 4, 7-9, 13-14"
  },
  {
    id: "psalm3",
    type: "Psalm",
    response: "My soul is thirsting for the living God: when shall I see him face to face?",
    title: "Psalm 42:2-3, 5; 43:3-5",
    theme: ["longing", "hope", "trust"],
    text: "As the hart panteth after the fountains of water; so my soul panteth after thee, O God.\n\nMy soul hath thirsted after the strong living God; when shall I come and appear before the face of God?\n\nThese things I remembered, and poured out my soul in me: for I shall go over into the place of the wonderful tabernacle, even to the house of God: With the voice of joy and praise; the noise of one feasting.\n\nSend forth thy light and thy truth: they have conducted me, and brought me unto thy holy hill, and into thy tabernacles.\n\nAnd I will go in to the altar of God: to God who giveth joy to my youth.\n\nTo thee, O God my God, I will give praise upon the harp: why art thou sad, O my soul? and why dost thou disquiet me?",
    ref: "Psalm 42:2-3, 5; 43:3-5"
  },
  {
    id: "psalm4",
    type: "Psalm",
    response: "The Lord is kind and merciful.",
    title: "Psalm 103:8, 10, 13-18",
    theme: ["praise", "mercy", "forgiveness"],
    text: "The Lord is compassionate and merciful: longsuffering and plenteous in mercy. He hath not dealt with us according to our sins: nor rewarded us according to our iniquities.\n\nAs a father hath compassion on his children, so hath the Lord compassion on them that fear him: For he knoweth our frame. He remembereth that we are dust:\n\nMan's days are as grass, as the flower of the field so shall he flourish. For the spirit shall pass in him, and he shall not be: and he shall know his place no more.\n\nBut the mercy of the Lord is from eternity and unto eternity upon them that fear him: And his justice unto children's children, To such as keep his covenant, And are mindful of his commandments to do them.",
    ref: "Psalm 103:8, 10, 13-18"
  },

  // Second Readings
  {
    id: "second1",
    type: "Second Reading",
    title: "Romans 6:3-9",
    theme: ["resurrection", "baptism", "new life"],
    text: "Know you not that all we, who are baptized in Christ Jesus, are baptized in his death? For we are buried together with him by baptism into death; that as Christ is risen from the dead by the glory of the Father, so we also may walk in newness of life. For if we have been planted together in the likeness of his death, we shall be also in the likeness of his resurrection. Knowing this, that our old man is crucified with him, that the body of sin may be destroyed, to the end that we may serve sin no longer. For he that is dead is justified from sin. Now if we be dead with Christ, we believe that we shall live also together with Christ: Knowing that Christ rising again from the dead, dieth now no more, death shall no more have dominion over him.",
    ref: "Romans 6:3-9"
  },
  {
    id: "second2",
    type: "Second Reading",
    title: "1 Thessalonians 4:13-18",
    theme: ["hope", "coming of the Lord", "resurrection"],
    text: "And we will not have you ignorant, brethren, concerning them that are asleep, that you be not sorrowful, even as others who have no hope. For if we believe that Jesus died, and rose again; even so them who have slept through Jesus, will God bring with him. For this we say unto you in the word of the Lord, that we who are alive, who remain unto the coming of the Lord, shall not prevent them who have slept. For the Lord himself shall come down from heaven with commandment, and with the voice of an archangel, and with the trumpet of God: and the dead who are in Christ, shall rise first. Then we who are alive, who are left, shall be taken up together with them in the clouds to meet Christ, into the air, and so shall we be always with the Lord. Wherefore, comfort ye one another with these words.",
    ref: "1 Thessalonians 4:13-18"
  },
  {
    id: "second3",
    type: "Second Reading",
    title: "1 Corinthians 15:20-28",
    theme: ["resurrection", "victory", "hope"],
    text: "But now Christ is risen from the dead, the firstfruits of them that sleep: For by a man came death, and by a man the resurrection of the dead. And as in Adam all die, so also in Christ all shall be made alive. But every one in his own order: the firstfruits Christ, then they that are of Christ, who have believed in his coming. Afterwards the end, when he shall have delivered up the kingdom to God and the Father, when he shall have brought to nought all principality, and power, and virtue. For he must reign, until he hath put all his enemies under his feet. And the enemy death shall be destroyed last: For he hath put all things under his feet. And whereas he saith, All things are put under him; undoubtedly, he is excepted, who put all things under him. And when all things shall be subdued unto him, then the Son also himself shall be subject unto him that put all things under him, that God may be all in all.",
    ref: "1 Corinthians 15:20-28"
  },
  {
    id: "second4",
    type: "Second Reading",
    title: "2 Corinthians 4:14-5:1",
    theme: ["resurrection", "faith", "eternal life"],
    text: "Knowing that he who raised up Jesus, will raise us up also with Jesus, and place us with you. For all things are for your sakes; that the grace abounding through many, may abound in thanksgiving unto the glory of God. For which cause we faint not; but though our outward man is corrupted, yet the inward man is renewed day by day. For that which is at present momentary and light of our tribulation, worketh for us above measure exceedingly an eternal weight of glory. While we look not at the things which are seen, but at the things which are not seen. For the things which are seen, are temporal; but the things which are not seen, are eternal. For we know, if our earthly house of this habitation be dissolved, that we have a building of God, a house not made with hands, eternal in heaven.",
    ref: "2 Corinthians 4:14-5:1"
  },

  // Gospels
  {
    id: "gospel1",
    type: "Gospel",
    title: "John 14:1-6",
    theme: ["comfort", "eternal life", "faith"],
    text: "Let not your heart be troubled. You believe in God, believe also in me. In my Father's house there are many mansions. If not, I would have told you: because I go to prepare a place for you. And if I shall go, and prepare a place for you, I will come again, and will take you to myself; that where I am, you also may be. And whither I go you know, and the way you know. Thomas saith to him: Lord, we know not whither thou goest; and how can we know the way? Jesus saith to him: I am the way, and the truth, and the life. No man cometh to the Father, but by me.",
    ref: "John 14:1-6"
  },
  {
    id: "gospel2",
    type: "Gospel",
    title: "Matthew 5:1-12",
    theme: ["blessedness", "kingdom", "comfort"],
    text: "And seeing the multitudes, he went up into a mountain, and when he was set down, his disciples came unto him. And opening his mouth, he taught them, saying: Blessed are the poor in spirit: for theirs is the kingdom of heaven. Blessed are the meek: for they shall possess the land. Blessed are they that mourn: for they shall be comforted. Blessed are they that hunger and thirst after justice: for they shall have their fill. Blessed are the merciful: for they shall obtain mercy. Blessed are the clean of heart: for they shall see God. Blessed are the peacemakers: for they shall be called children of God. Blessed are they that suffer persecution for justice' sake: for theirs is the kingdom of heaven. Blessed are ye when they shall revile you, and persecute you, and speak all that is evil against you, untruly, for my sake: Be glad and rejoice, for your reward is very great in heaven. For so they persecuted the prophets that were before you.",
    ref: "Matthew 5:1-12"
  },
  {
    id: "gospel3",
    type: "Gospel",
    title: "John 11:17-27",
    theme: ["resurrection", "faith", "eternal life"],
    text: "Jesus therefore came, and found that he had been four days already in the grave. (Now Bethania was near Jerusalem, about fifteen furlongs off.) And many of the Jews were come to Martha and Mary, to comfort them concerning their brother. Martha therefore, as soon as she heard that Jesus had come, went to meet him: but Mary sat at home. Martha therefore said to Jesus: Lord, if thou hadst been here, my brother had not died. But now also I know that whatsoever thou wilt ask of God, God will give it thee. Jesus saith to her: Thy brother shall rise again. Martha saith to him: I know that he shall rise again, in the resurrection at the last day. Jesus said to her: I am the resurrection and the life: he that believeth in me, although he be dead, shall live: And every one that liveth, and believeth in me, shall not die for ever. Believest thou this? She saith to him: Yea, Lord, I have believed that thou art Christ the Son of the living God, who art come into this world.",
    ref: "John 11:17-27"
  },
  {
    id: "gospel4",
    type: "Gospel",
    title: "Luke 23:33, 39-43",
    theme: ["forgiveness", "paradise", "salvation"],
    text: "And when they were come to the place which is called Calvary, they crucified him there; and the robbers, one on the right hand, and the other on the left. And one of those robbers who were hanged, blasphemed him, saying: If thou be Christ, save thyself and us. But the other answering, rebuked him, saying: Neither dost thou fear God, seeing thou art condemned under the same condemnation? And we indeed justly, for we receive the due reward of our deeds; but this man hath done no evil. And he said to Jesus: Lord, remember me when thou shalt come into thy kingdom. And Jesus said to him: Amen I say to thee, this day thou shalt be with me in paradise.",
    ref: "Luke 23:33, 39-43"
  }
];
