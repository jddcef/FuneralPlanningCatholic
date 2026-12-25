// Comprehensive Catholic funeral readings, categorized and tagged with themes
//
// `ref` must name exactly the verses in `text`, because people may read from the booklet.
// Psalms also have `response`, the people's response (US Lectionary for Mass, no. 1013),
// and a blank line ("\n\n") in `text` wherever the response is repeated.
window.readings = [
  // First Readings
  {
    id: "first1",
    type: "First Reading",
    title: "Wisdom 3:1-9",
    theme: ["hope", "resurrection", "eternal life"],
    text: "The souls of the just are in the hand of God, and no torment shall touch them. They seemed, in the view of the foolish, to be dead; and their passing away was thought an affliction and their going forth from us, utter destruction. But they are in peace. For if before men, indeed, they be punished, yet is their hope full of immortality; chastised a little, they shall be greatly blessed, because God tried them and found them worthy of himself. As gold in the furnace, he proved them, and as sacrificial offerings he took them to himself. In the time of their visitation they shall shine, and shall dart about as sparks through stubble; they shall judge nations and rule over peoples, and the Lord shall be their King forever.",
    ref: "Wisdom 3:1-9"
  },
  {
    id: "first2",
    type: "First Reading",
    title: "Job 19:1, 23-27a",
    theme: ["hope", "eternal life", "redemption"],
    text: "Job answered and said: Oh, would that my words were written down! Would that they were inscribed in a record: That with an iron chisel and with lead they were cut in the rock forever! But as for me, I know that my Vindicator lives, and that he will at last stand forth upon the dust; whom I myself shall see: my own eyes, not another's, shall behold him, and from my flesh I shall see God; my inmost being is consumed with longing.",
    ref: "Job 19:1, 23-27a"
  },
  {
    id: "first3",
    type: "First Reading",
    title: "Isaiah 25:6-9",
    theme: ["feast", "victory", "comfort"],
    text: "On this mountain the Lord of hosts will provide for all peoples a feast of rich food and choice wines, juicy, rich food and pure, choice wines. On this mountain he will destroy the veil that veils all peoples, the web that is woven over all nations; he will destroy death forever. The Lord God will wipe away the tears from all faces; the reproach of his people he will remove from the whole earth; for the Lord has spoken. On that day it will be said: 'Behold our God, to whom we looked to save us! This is the Lord for whom we looked; let us rejoice and be glad that he has saved us!'",
    ref: "Isaiah 25:6-9"
  },
  {
    id: "first4",
    type: "First Reading",
    title: "Lamentations 3:17-25",
    theme: ["hope", "faith", "patience"],
    text: "My soul is deprived of peace, I have forgotten what happiness is; I tell myself my future is lost, all that I hoped for from the Lord. The thought of my homeless poverty is wormwood and gall; remembering it over and over leaves my soul downcast within me. But I will call this to mind, as my reason to have hope: The favors of the Lord are not exhausted, his mercies are not spent; they are renewed each morning, so great is his faithfulness. My portion is the Lord, says my soul; therefore will I hope in him. Good is the Lord to one who waits for him, to the soul that seeks him.",
    ref: "Lamentations 3:17-25"
  },

  // Psalms
  {
    id: "psalm1",
    type: "Psalm",
    response: "The Lord is my shepherd; there is nothing I shall want.",
    title: "Psalm 23:1-6",
    theme: ["comfort", "trust", "guidance"],
    text: "The Lord is my shepherd, there is nothing I shall want. In green pastures he gives me repose; beside restful waters he leads me; he refreshes my soul. He guides me in right paths for his name's sake.\n\nEven though I walk in the dark valley I fear no evil; for you are at my side with your rod and your staff that give me courage.\n\nYou spread the table before me in the sight of my foes; you anoint my head with oil; my cup overflows.\n\nOnly goodness and kindness follow me all the days of my life; and I shall dwell in the house of the Lord for years to come.",
    ref: "Psalm 23:1-6"
  },
  {
    id: "psalm2",
    type: "Psalm",
    response: "The Lord is my light and my salvation.",
    title: "Psalm 27:1-4",
    theme: ["trust", "light", "courage"],
    text: "The Lord is my light and my salvation; whom should I fear? The Lord is my life's refuge; of whom should I be afraid?\n\nWhen evildoers come at me to devour my flesh, my foes and my enemies themselves stumble and fall.\n\nThough an army encamp against me, my heart will not fear; though war be waged upon me, even then will I trust.\n\nOne thing I ask of the Lord; this I seek: to dwell in the house of the Lord all the days of my life, that I may gaze on the loveliness of the Lord and contemplate his temple.",
    ref: "Psalm 27:1-4"
  },
  {
    id: "psalm3",
    type: "Psalm",
    response: "My soul is thirsting for the living God: when shall I see him face to face?",
    title: "Psalm 42:2-4, 10-11",
    theme: ["longing", "hope", "trust"],
    text: "As the deer longs for the running waters, so my soul longs for you, O God.\n\nMy soul thirsts for God, the living God. When shall I come and behold the face of God?\n\nMy tears have been my food day and night, while men say to me continually, 'Where is your God?'\n\nI will say to God, my rock, 'Why have you forgotten me? Why do I go mourning because of the oppression of the enemy?'\n\nAs with a deadly wound in my body, my adversaries taunt me, while they say to me continually, 'Where is your God?'",
    ref: "Psalm 42:2-4, 10-11"
  },
  {
    id: "psalm4",
    type: "Psalm",
    response: "The Lord is kind and merciful.",
    title: "Psalm 103:1-6",
    theme: ["praise", "mercy", "forgiveness"],
    text: "Bless the Lord, O my soul, and all that is within me, bless his holy name.\n\nBless the Lord, O my soul, and forget not all his benefits, who forgives all your iniquity, who heals all your diseases,\n\nwho redeems your life from the pit, who crowns you with steadfast love and mercy, who satisfies you with good so that your youth is renewed like the eagle's.\n\nThe Lord works vindication and justice for all who are oppressed.",
    ref: "Psalm 103:1-6"
  },

  // Second Readings
  {
    id: "second1",
    type: "Second Reading",
    title: "Romans 6:3-9",
    theme: ["resurrection", "baptism", "new life"],
    text: "Are you unaware that we who were baptized into Christ Jesus were baptized into his death? We were indeed buried with him through baptism into death, so that, just as Christ was raised from the dead by the glory of the Father, we too might live in newness of life. For if we have grown into union with him through a death like his, we shall also be united with him in the resurrection. We know that our old self was crucified with him, so that our sinful body might be done away with, that we might no longer be in slavery to sin. For a dead person has been absolved from sin. If, then, we have died with Christ, we believe that we shall also live with him. We know that Christ, raised from the dead, dies no more; death no longer has power over him.",
    ref: "Romans 6:3-9"
  },
  {
    id: "second2",
    type: "Second Reading",
    title: "1 Thessalonians 4:13-18",
    theme: ["hope", "coming of the Lord", "resurrection"],
    text: "We do not want you to be unaware, brothers and sisters, about those who have fallen asleep, so that you may not grieve like the rest, who have no hope. For if we believe that Jesus died and rose, so too will God, through him, bring with him those who have fallen asleep. Indeed, we tell you this, on the word of the Lord, that we who are alive, who are left until the coming of the Lord, will surely not precede those who have fallen asleep. For the Lord himself, with a word of command, with the voice of an archangel and with the trumpet of God, will come down from heaven, and the dead in Christ will rise first. Then we who are alive, who are left, will be caught up together with them in the clouds to meet the Lord in the air. Thus we shall always be with the Lord. Therefore, console one another with these words.",
    ref: "1 Thessalonians 4:13-18"
  },
  {
    id: "second3",
    type: "Second Reading",
    title: "1 Corinthians 15:20-24",
    theme: ["resurrection", "victory", "hope"],
    text: "But now Christ has been raised from the dead, the firstfruits of those who have fallen asleep. For since death came through a human being, the resurrection of the dead came also through a human being. For just as in Adam all die, so too in Christ shall all be brought to life, but each one in proper order: Christ the firstfruits; then, at his coming, those who belong to Christ; then comes the end, when he hands over the kingdom to his God and Father, when he has destroyed every sovereignty and every authority and power.",
    ref: "1 Corinthians 15:20-24"
  },
  {
    id: "second4",
    type: "Second Reading",
    title: "2 Corinthians 4:14-5:1",
    theme: ["resurrection", "faith", "eternal life"],
    text: "We know that the one who raised the Lord Jesus will raise us also with Jesus and place us with you in his presence. Everything indeed is for you, so that the grace bestowed in abundance on more and more people may cause the thanksgiving to overflow for the glory of God. Therefore, we are not discouraged; rather, although our outer self is wasting away, our inner self is being renewed day by day. For this momentary light affliction is producing for us an eternal weight of glory beyond all comparison, as we look not to what is seen but to what is unseen; for what is seen is transitory, but what is unseen is eternal. For we know that if our earthly dwelling, a tent, should be destroyed, we have a building from God, a dwelling not made with hands, eternal in heaven.",
    ref: "2 Corinthians 4:14-5:1"
  },

  // Gospels
  {
    id: "gospel1",
    type: "Gospel",
    title: "John 14:1-6",
    theme: ["comfort", "eternal life", "faith"],
    text: "Jesus said to his disciples: 'Do not let your hearts be troubled. You have faith in God; have faith also in me. In my Father's house there are many dwelling places. If there were not, would I have told you that I am going to prepare a place for you? And if I go and prepare a place for you, I will come back again and take you to myself, so that where I am you also may be. Where I am going you know the way.' Thomas said to him, 'Master, we do not know where you are going; how can we know the way?' Jesus said to him, 'I am the way and the truth and the life. No one comes to the Father except through me.'",
    ref: "John 14:1-6"
  },
  {
    id: "gospel2",
    type: "Gospel",
    title: "Matthew 5:1-10",
    theme: ["blessedness", "kingdom", "comfort"],
    text: "When Jesus saw the crowds, he went up the mountain, and after he had sat down, his disciples came to him. He began to teach them, saying: 'Blessed are the poor in spirit, for theirs is the kingdom of heaven. Blessed are they who mourn, for they will be comforted. Blessed are the meek, for they will inherit the land. Blessed are they who hunger and thirst for righteousness, for they will be satisfied. Blessed are the merciful, for they will be shown mercy. Blessed are the clean of heart, for they will see God. Blessed are the peacemakers, for they will be called children of God. Blessed are they who are persecuted for the sake of righteousness, for theirs is the kingdom of heaven.'",
    ref: "Matthew 5:1-10"
  },
  {
    id: "gospel3",
    type: "Gospel",
    title: "John 11:17-27",
    theme: ["resurrection", "faith", "eternal life"],
    text: "When Jesus arrived, he found that Lazarus had already been in the tomb for four days. Now Bethany was near Jerusalem, only about two miles away. And many of the Jews had come to Martha and Mary to comfort them about their brother. When Martha heard that Jesus was coming, she went to meet him; but Mary sat at home. Martha said to Jesus, 'Lord, if you had been here, my brother would not have died. But even now I know that whatever you ask of God, God will give you.' Jesus said to her, 'Your brother will rise.' Martha said to him, 'I know he will rise, in the resurrection on the last day.' Jesus told her, 'I am the resurrection and the life; whoever believes in me, even if he dies, will live, and everyone who lives and believes in me will never die. Do you believe this?' She said to him, 'Yes, Lord. I have come to believe that you are the Christ, the Son of God, the one who is coming into the world.'",
    ref: "John 11:17-27"
  },
  {
    id: "gospel4",
    type: "Gospel",
    title: "Luke 23:33, 39-43",
    theme: ["forgiveness", "paradise", "salvation"],
    text: "When they came to the place called the Skull, they crucified him and the criminals there, one on his right, the other on his left. Now one of the criminals hanging there reviled Jesus, saying, 'Are you not the Christ? Save yourself and us.' The other, however, rebuking him, said in reply, 'Have you no fear of God, for you are subject to the same condemnation? And indeed, we have been condemned justly, for the sentence we received corresponds to our crimes, but this man has done nothing criminal.' Then he said, 'Jesus, remember me when you come into your kingdom.' He replied to him, 'Amen, I say to you, today you will be with me in Paradise.'",
    ref: "Luke 23:33, 39-43"
  }
];
