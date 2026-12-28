const FESTIVALS = [
  // Global (16)
  ["new_year_2027","New Year","New Year 2027","✨","Global","FIREWORKS_BURST","12-28","01-01","#F59E0B",["#FCD34D","#F59E0B","#FB7185","#2DD4BF","#FFFFFF"]],
  ["new_years_day","New Year's Day","Happy New Year","🎉","Global","CONFETTI_RAIN","01-01","01-02","#EAB308",["#FDE047","#38BDF8","#F472B6","#34D399","#FFFFFF"]],
  ["valentines_day","Valentine's Day","Happy Valentine's","💖","Global","HEARTS_BUBBLES","02-12","02-14","#EC4899",["#F472B6","#FB7185","#FDA4AF","#F43F5E","#FFE4E6"]],
  ["womens_day","Women's Day","Happy Women's Day","💜","Global","PETALS_FLOAT","03-07","03-08","#9333EA",["#C084FC","#E879F9","#F472B6","#A855F7","#FFFFFF"]],
  ["earth_day","Earth Day","Save Earth","🌍","Global","AURORA_STARS","04-20","04-22","#10B981",["#34D399","#2DD4BF","#38BDF8","#84CC16","#ECFDF5"]],
  ["mothers_day","Mother's Day","Happy Mother's Day","🌸","Global","HEARTS_BUBBLES","05-09","05-11","#F43F5E",["#FDA4AF","#F9A8D4","#FDE68A","#FB7185","#FFFFFF"]],
  ["environment_day","Environment Day","Go Green Day","🌿","Global","LEAVES_DRIFT","06-04","06-05","#16A34A",["#4ADE80","#22C55E","#A3E635","#2DD4BF","#ECFDF5"]],
  ["pride_month","Pride Celebration","Happy Pride","🌈","Global","CONFETTI_RAIN","06-01","06-30","#EC4899",["#EF4444","#F59E0B","#10B981","#3B82F6","#A855F7"]],
  ["fathers_day","Father's Day","Happy Father's Day","👔","Global","AURORA_STARS","06-18","06-21","#2563EB",["#60A5FA","#38BDF8","#1D4ED8","#FCD34D","#FFFFFF"]],
  ["yoga_day","International Yoga Day","Yoga & Peace","🧘","Global","AURORA_STARS","06-20","06-21","#14B8A6",["#5EEAD4","#2DD4BF","#38BDF8","#A7F3D0","#FFFFFF"]],
  ["music_day","World Music Day","Music Day","🎵","Global","CONFETTI_RAIN","06-20","06-21","#8B5CF6",["#A78BFA","#EC4899","#38BDF8","#F59E0B","#FFFFFF"]],
  ["friendship_day","Friendship Day","Happy Friendship","🤝","Global","HEARTS_BUBBLES","08-01","08-03","#F97316",["#FB923C","#FACC15","#34D399","#60A5FA","#FFFFFF"]],
  ["peace_day","World Peace Day","Peace & Unity","🕊️","Global","AURORA_STARS","09-20","09-21","#0EA5E9",["#7DD3FC","#FFFFFF","#38BDF8","#A7F3D0","#E0F2FE"]],
  ["mental_health_day","Mental Health Day","Stay Mindful","💚","Global","AURORA_STARS","10-09","10-10","#10B981",["#6EE7B7","#34D399","#2DD4BF","#A7F3D0","#FFFFFF"]],
  ["christmas_eve","Christmas Eve","Christmas Eve","🎄","Global","SNOW_FLAKES","12-23","12-24","#DC2626",["#FFFFFF","#EF4444","#22C55E","#FCD34D","#DBEAFE"]],
  ["christmas","Christmas","Merry Christmas","🎅","Global","SNOW_FLAKES","12-24","12-26","#DC2626",["#FFFFFF","#22C55E","#EF4444","#FDE047","#E0F2FE"]],
  // USA & Americas (20)
  ["mlk_day","MLK Jr. Day","MLK Day","✊","USA & Americas","AURORA_STARS","01-18","01-20","#6366F1",["#FCD34D","#818CF8","#FFFFFF","#38BDF8","#C7D2FE"]],
  ["groundhog_day","Groundhog Day","Groundhog Day","🌤️","USA & Americas","LEAVES_DRIFT","02-01","02-02","#D97706",["#FBBF24","#92400E","#A3E635","#FDE68A","#FFFFFF"]],
  ["super_bowl","Super Bowl Sunday","Game Day","🏈","USA & Americas","CONFETTI_RAIN","02-08","02-10","#EF4444",["#3B82F6","#EF4444","#FFFFFF","#F59E0B","#22C55E"]],
  ["presidents_day","Presidents' Day","Presidents' Day","🇺🇸","USA & Americas","FIREWORKS_BURST","02-15","02-17","#2563EB",["#EF4444","#FFFFFF","#3B82F6","#FCD34D","#60A5FA"]],
  ["mardi_gras","Mardi Gras","Mardi Gras","🎭","USA & Americas","CONFETTI_RAIN","02-16","02-18","#9333EA",["#A855F7","#FACC15","#22C55E","#FDE047","#C084FC"]],
  ["rio_carnival","Rio Carnival","Carnival Time","🎊","USA & Americas","CONFETTI_RAIN","02-13","02-18","#F59E0B",["#EC4899","#FACC15","#10B981","#38BDF8","#A855F7"]],
  ["st_patricks_usa","St. Patrick's Day","Happy St. Patrick's","☘️","USA & Americas","PETALS_FLOAT","03-16","03-17","#16A34A",["#22C55E","#4ADE80","#86EFAC","#FACC15","#ECFDF5"]],
  ["easter_sunday","Easter Sunday","Happy Easter","🐣","USA & Americas","PETALS_FLOAT","04-04","04-06","#EC4899",["#F9A8D4","#93C5FD","#FDE68A","#A7F3D0","#DDD6FE"]],
  ["cinco_de_mayo","Cinco de Mayo","Cinco de Mayo","🌮","USA & Americas","CONFETTI_RAIN","05-04","05-05","#16A34A",["#16A34A","#FFFFFF","#EF4444","#FACC15","#4ADE80"]],
  ["memorial_day","Memorial Day","Memorial Day","🎖️","USA & Americas","FIREWORKS_BURST","05-24","05-26","#1D4ED8",["#EF4444","#FFFFFF","#3B82F6","#93C5FD","#FDE68A"]],
  ["juneteenth","Juneteenth","Juneteenth","🌟","USA & Americas","FIREWORKS_BURST","06-18","06-19","#DC2626",["#EF4444","#FACC15","#16A34A","#FDE047","#FFFFFF"]],
  ["canada_day","Canada Day","Happy Canada Day","🍁","USA & Americas","FIREWORKS_BURST","06-30","07-01","#DC2626",["#EF4444","#FFFFFF","#F87171","#FCA5A5","#FEE2E2"]],
  ["july_4th","4th of July (US)","Happy 4th of July","🎆","USA & Americas","FIREWORKS_BURST","07-02","07-04","#2563EB",["#EF4444","#FFFFFF","#3B82F6","#FCD34D","#60A5FA"]],
  ["labor_day","Labor Day (US)","Happy Labor Day","🛠️","USA & Americas","CONFETTI_RAIN","09-04","09-07","#0284C7",["#38BDF8","#EF4444","#FFFFFF","#F59E0B","#7DD3FC"]],
  ["brazil_indep","Brazil Independence","Viva Brasil","🇧🇷","USA & Americas","FIREWORKS_BURST","09-06","09-07","#16A34A",["#22C55E","#FACC15","#2563EB","#FFFFFF","#4ADE80"]],
  ["mexico_indep","Mexico Independence","Viva Mexico","🇲🇽","USA & Americas","FIREWORKS_BURST","09-15","09-16","#16A34A",["#16A34A","#FFFFFF","#DC2626","#FACC15","#4ADE80"]],
  ["halloween","Halloween","Happy Halloween","🎃","USA & Americas","DIYA_LANTERNS","10-25","10-31","#F97316",["#F97316","#A855F7","#FACC15","#FB923C","#FFFFFF"]],
  ["dia_muertos","Dia de los Muertos","Dia de Muertos","💀","USA & Americas","PETALS_FLOAT","11-01","11-02","#F59E0B",["#F97316","#EC4899","#A855F7","#FACC15","#FFFFFF"]],
  ["veterans_day","Veterans Day","Veterans Day","🇺🇸","USA & Americas","AURORA_STARS","11-10","11-11","#1E40AF",["#EF4444","#FFFFFF","#3B82F6","#FCD34D","#93C5FD"]],
  ["thanksgiving","Thanksgiving","Happy Thanksgiving","🦃","USA & Americas","LEAVES_DRIFT","11-22","11-27","#D97706",["#F59E0B","#DC2626","#92400E","#FBBF24","#FB923C"]],
  // India & South Asia (20)
  ["lohri","Lohri","Happy Lohri","🔥","India & South Asia","DIYA_LANTERNS","01-12","01-13","#F97316",["#F97316","#FACC15","#EF4444","#FDE047","#FED7AA"]],
  ["makar_sankranti","Makar Sankranti","Happy Sankranti","🪁","India & South Asia","CONFETTI_RAIN","01-13","01-15","#F59E0B",["#F97316","#38BDF8","#EC4899","#FACC15","#22C55E"]],
  ["pongal","Pongal","Happy Pongal","🌾","India & South Asia","DIYA_LANTERNS","01-14","01-17","#EAB308",["#FACC15","#F97316","#16A34A","#FDE047","#FFFFFF"]],
  ["republic_day_in","Republic Day (India)","Republic Day","🇮🇳","India & South Asia","FIREWORKS_BURST","01-25","01-26","#F97316",["#FF9933","#FFFFFF","#138808","#2563EB","#FCD34D"]],
  ["vasant_panchami","Vasant Panchami","Vasant Panchami","🌼","India & South Asia","PETALS_FLOAT","02-01","02-02","#EAB308",["#FACC15","#FDE047","#F59E0B","#FFFFFF","#FEF08A"]],
  ["mahashivratri","Mahashivratri","Har Har Mahadev","🔱","India & South Asia","AURORA_STARS","02-14","02-16","#6366F1",["#818CF8","#38BDF8","#C084FC","#FDE68A","#FFFFFF"]],
  ["holi","Holi","Happy Holi","🎨","India & South Asia","PETALS_FLOAT","03-02","03-05","#EC4899",["#EC4899","#FACC15","#22C55E","#38BDF8","#A855F7"]],
  ["ugadi_gudi","Ugadi / Gudi Padwa","Happy Ugadi","🌸","India & South Asia","PETALS_FLOAT","03-19","03-20","#F59E0B",["#F97316","#FACC15","#22C55E","#FB7185","#FFFFFF"]],
  ["ram_navami","Ram Navami","Happy Ram Navami","🏹","India & South Asia","DIYA_LANTERNS","03-26","03-27","#F97316",["#FB923C","#FACC15","#EF4444","#FDE68A","#FFFFFF"]],
  ["baisakhi","Baisakhi","Happy Baisakhi","🌾","India & South Asia","CONFETTI_RAIN","04-13","04-14","#F59E0B",["#FACC15","#F97316","#22C55E","#EC4899","#FFFFFF"]],
  ["buddha_purnima","Buddha Purnima","Buddha Purnima","🪷","India & South Asia","DIYA_LANTERNS","05-01","05-02","#F59E0B",["#FDE68A","#FBBF24","#FDA4AF","#FFFFFF","#DDD6FE"]],
  ["independence_day_in","Independence Day (IN)","Happy Independence","🇮🇳","India & South Asia","FIREWORKS_BURST","08-14","08-15","#F97316",["#FF9933","#FFFFFF","#138808","#3B82F6","#FDE047"]],
  ["raksha_bandhan","Raksha Bandhan","Happy Rakhi","🧵","India & South Asia","HEARTS_BUBBLES","08-27","08-29","#EC4899",["#F472B6","#FACC15","#F97316","#A855F7","#FFFFFF"]],
  ["onam","Onam","Happy Onam","🌼","India & South Asia","PETALS_FLOAT","08-24","08-28","#EAB308",["#FACC15","#F97316","#22C55E","#FFFFFF","#EC4899"]],
  ["janmashtami","Janmashtami","Happy Janmashtami","🦚","India & South Asia","AURORA_STARS","09-03","09-05","#2563EB",["#38BDF8","#14B8A6","#FACC15","#8B5CF6","#FFFFFF"]],
  ["ganesh_chaturthi","Ganesh Chaturthi","Ganpati Bappa","🐘","India & South Asia","PETALS_FLOAT","09-13","09-23","#F97316",["#F97316","#FACC15","#EF4444","#EC4899","#FFFFFF"]],
  ["navratri","Navratri & Durga Puja","Happy Navratri","🪔","India & South Asia","DIYA_LANTERNS","10-10","10-20","#E11D48",["#F97316","#FACC15","#EC4899","#A855F7","#FFFFFF"]],
  ["dussehra","Dussehra","Happy Dussehra","✨","India & South Asia","FIREWORKS_BURST","10-19","10-21","#F59E0B",["#F97316","#EF4444","#FACC15","#FFFFFF","#FDE68A"]],
  ["diwali","Diwali","Happy Diwali","🪔","India & South Asia","DIYA_LANTERNS","11-05","11-10","#F59E0B",["#FCD34D","#F97316","#FB7185","#FACC15","#FFFFFF"]],
  ["chhath_puja","Chhath Puja","Happy Chhath","🌅","India & South Asia","DIYA_LANTERNS","11-13","11-16","#F97316",["#FBBF24","#F97316","#EF4444","#FDE68A","#FFFFFF"]],
  // Europe (14)
  ["epiphany","Epiphany","Happy Epiphany","⭐","Europe","AURORA_STARS","01-05","01-06","#F59E0B",["#FCD34D","#60A5FA","#FFFFFF","#A78BFA","#FDE68A"]],
  ["orthodox_christmas","Orthodox Christmas","Merry Christmas","❄️","Europe","SNOW_FLAKES","01-06","01-07","#38BDF8",["#FFFFFF","#93C5FD","#FCD34D","#E0F2FE","#60A5FA"]],
  ["venice_carnival","Venice Carnival","Venice Carnival","🎭","Europe","CONFETTI_RAIN","02-06","02-17","#B45309",["#FCD34D","#7C3AED","#DC2626","#FFFFFF","#38BDF8"]],
  ["burns_night","Burns Night (UK)","Burns Night","🏴","Europe","AURORA_STARS","01-24","01-25","#1D4ED8",["#3B82F6","#FFFFFF","#F59E0B","#93C5FD","#FDE68A"]],
  ["kings_day_nl","King's Day (NL)","Happy King's Day","🧡","Europe","CONFETTI_RAIN","04-26","04-27","#F97316",["#F97316","#FB923C","#FFFFFF","#FACC15","#3B82F6"]],
  ["may_day_eu","May Day","Happy May Day","🌷","Europe","PETALS_FLOAT","04-30","05-01","#EC4899",["#F472B6","#4ADE80","#FACC15","#FB7185","#FFFFFF"]],
  ["midsummer","Midsummer Festival","Midsummer","☀️","Europe","PETALS_FLOAT","06-19","06-22","#EAB308",["#FACC15","#38BDF8","#4ADE80","#FFFFFF","#FDE68A"]],
  ["bastille_day","Bastille Day (FR)","Bastille Day","🇫🇷","Europe","FIREWORKS_BURST","07-13","07-14","#2563EB",["#2563EB","#FFFFFF","#EF4444","#FCD34D","#60A5FA"]],
  ["la_tomatina","La Tomatina (ES)","La Tomatina","🍅","Europe","CONFETTI_RAIN","08-26","08-27","#DC2626",["#EF4444","#F97316","#FACC15","#22C55E","#FFFFFF"]],
  ["oktoberfest","Oktoberfest (DE)","Oktoberfest","🥨","Europe","LEAVES_DRIFT","09-19","10-04","#0284C7",["#38BDF8","#F59E0B","#FFFFFF","#D97706","#93C5FD"]],
  ["german_unity","German Unity Day","Unity Day","🇩🇪","Europe","FIREWORKS_BURST","10-02","10-03","#D97706",["#1F2937","#DC2626","#FACC15","#FFFFFF","#F59E0B"]],
  ["guy_fawkes","Bonfire Night (UK)","Bonfire Night","🎆","Europe","FIREWORKS_BURST","11-04","11-05","#F97316",["#F97316","#FACC15","#EF4444","#38BDF8","#FFFFFF"]],
  ["st_nicholas","St. Nicholas Day","St. Nicholas Day","🎁","Europe","SNOW_FLAKES","12-05","12-06","#DC2626",["#FFFFFF","#EF4444","#FCD34D","#22C55E","#DBEAFE"]],
  ["boxing_day","Boxing Day","Boxing Day","🎀","Europe","SNOW_FLAKES","12-26","12-26","#0EA5E9",["#FFFFFF","#38BDF8","#F43F5E","#FCD34D","#E0F2FE"]],
  // Asia-Pacific (16)
  ["harbin_ice","Harbin Ice Festival","Ice Festival","🧊","Asia-Pacific","SNOW_FLAKES","01-05","01-15","#06B6D4",["#67E8F9","#38BDF8","#FFFFFF","#A78BFA","#E0F2FE"]],
  ["australia_day","Australia Day","Australia Day","🇦🇺","Asia-Pacific","FIREWORKS_BURST","01-25","01-26","#0284C7",["#2563EB","#FFFFFF","#EF4444","#FACC15","#38BDF8"]],
  ["lunar_new_year","Lunar New Year","Happy Lunar NY","🧧","Asia-Pacific","FIREWORKS_BURST","02-05","02-12","#DC2626",["#EF4444","#FACC15","#F97316","#FDE047","#FFFFFF"]],
  ["seollal","Seollal (Korea)","Happy Seollal","🇰🇷","Asia-Pacific","PETALS_FLOAT","02-05","02-08","#EC4899",["#FB7185","#38BDF8","#FACC15","#FFFFFF","#A78BFA"]],
  ["tet_vietnam","Tết (Vietnam)","Chúc Mừng Tết","🌸","Asia-Pacific","PETALS_FLOAT","02-05","02-10","#DC2626",["#EF4444","#FACC15","#F472B6","#FDE047","#FFFFFF"]],
  ["lantern_festival","Lantern Festival","Lantern Festival","🏮","Asia-Pacific","DIYA_LANTERNS","02-20","02-22","#F97316",["#EF4444","#FACC15","#F97316","#FDE68A","#FFFFFF"]],
  ["hinamatsuri","Hinamatsuri (JP)","Girls' Day","🎎","Asia-Pacific","PETALS_FLOAT","03-02","03-03","#EC4899",["#F9A8D4","#FFFFFF","#4ADE80","#FB7185","#FCE7F3"]],
  ["sakura_hanami","Cherry Blossom (JP)","Sakura Season","🌸","Asia-Pacific","PETALS_FLOAT","03-25","04-15","#F472B6",["#FBCFE8","#F9A8D4","#FFFFFF","#FDA4AF","#F472B6"]],
  ["songkran","Songkran (Thailand)","Happy Songkran","💦","Asia-Pacific","HEARTS_BUBBLES","04-13","04-15","#0EA5E9",["#38BDF8","#67E8F9","#FFFFFF","#2DD4BF","#FCD34D"]],
  ["golden_week","Golden Week (JP)","Golden Week","✨","Asia-Pacific","CONFETTI_RAIN","04-29","05-05","#EAB308",["#FACC15","#F59E0B","#38BDF8","#EC4899","#FFFFFF"]],
  ["dragon_boat","Dragon Boat Festival","Dragon Boat","🐉","Asia-Pacific","AURORA_STARS","06-18","06-20","#10B981",["#34D399","#FACC15","#EF4444","#38BDF8","#FFFFFF"]],
  ["tanabata","Tanabata Star Festival","Star Festival","🌌","Asia-Pacific","AURORA_STARS","07-06","07-07","#6366F1",["#818CF8","#38BDF8","#FDE047","#F472B6","#FFFFFF"]],
  ["obon_jp","Obon Festival (JP)","Obon Festival","🏮","Asia-Pacific","DIYA_LANTERNS","08-13","08-16","#F97316",["#FDBA74","#F97316","#FACC15","#FFFFFF","#FB7185"]],
  ["mid_autumn","Mid-Autumn Festival","Mid-Autumn","🥮","Asia-Pacific","DIYA_LANTERNS","09-24","09-26","#F59E0B",["#FDE68A","#F59E0B","#FB923C","#FFFFFF","#FCD34D"]],
  ["chuseok","Chuseok (Korea)","Happy Chuseok","🌕","Asia-Pacific","LEAVES_DRIFT","09-24","09-27","#D97706",["#FDE68A","#F59E0B","#EA580C","#FFFFFF","#FBBF24"]],
  ["loy_krathong","Loy Krathong (TH)","Loy Krathong","🕯️","Asia-Pacific","DIYA_LANTERNS","11-23","11-25","#F59E0B",["#FCD34D","#FB923C","#F472B6","#2DD4BF","#FFFFFF"]],
  // Middle East & Africa (10)
  ["ramadan","Ramadan Kareem","Ramadan Kareem","🌙","Middle East & Africa","AURORA_STARS","02-17","03-19","#10B981",["#FCD34D","#34D399","#FDE68A","#2DD4BF","#FFFFFF"]],
  ["eid_al_fitr","Eid al-Fitr","Eid Mubarak","🌙","Middle East & Africa","AURORA_STARS","03-19","03-22","#059669",["#FCD34D","#10B981","#FFFFFF","#2DD4BF","#F59E0B"]],
  ["nowruz","Nowruz (Persian NY)","Happy Nowruz","🌷","Middle East & Africa","PETALS_FLOAT","03-20","03-22","#16A34A",["#22C55E","#F472B6","#FACC15","#38BDF8","#FFFFFF"]],
  ["eid_al_adha","Eid al-Adha","Eid al-Adha","✨","Middle East & Africa","DIYA_LANTERNS","05-26","05-29","#0D9488",["#FCD34D","#2DD4BF","#F59E0B","#FFFFFF","#34D399"]],
  ["purim","Purim","Happy Purim","🎭","Middle East & Africa","CONFETTI_RAIN","03-02","03-03","#7C3AED",["#A855F7","#FACC15","#EC4899","#38BDF8","#FFFFFF"]],
  ["passover","Passover","Happy Passover","🌿","Middle East & Africa","AURORA_STARS","04-01","04-09","#2563EB",["#60A5FA","#FCD34D","#FFFFFF","#38BDF8","#DBEAFE"]],
  ["rosh_hashanah","Rosh Hashanah","Shana Tova","🍯","Middle East & Africa","LEAVES_DRIFT","09-11","09-13","#D97706",["#FCD34D","#F59E0B","#DC2626","#FFFFFF","#FDE68A"]],
  ["yom_kippur","Yom Kippur","G'mar Chatima","🕊️","Middle East & Africa","AURORA_STARS","09-20","09-21","#60A5FA",["#FFFFFF","#93C5FD","#E0F2FE","#FDE68A","#BFDBFE"]],
  ["hanukkah","Hanukkah","Happy Hanukkah","🕎","Middle East & Africa","DIYA_LANTERNS","12-04","12-12","#2563EB",["#60A5FA","#FCD34D","#FFFFFF","#38BDF8","#FDE68A"]],
  ["kwanzaa","Kwanzaa","Happy Kwanzaa","🕯️","Middle East & Africa","DIYA_LANTERNS","12-26","01-01","#DC2626",["#EF4444","#16A34A","#FACC15","#1F2937","#FDE047"]],
  // Seasons & Fun (12)
  ["winter_wonder","Winter Wonderland","Winter Vibes","❄️","Seasons & Fun","SNOW_FLAKES","01-10","01-31","#0EA5E9",["#FFFFFF","#BAE6FD","#7DD3FC","#38BDF8","#E0F2FE"]],
  ["pi_day","Pi Day (3.14)","Happy Pi Day","🥧","Seasons & Fun","AURORA_STARS","03-14","03-14","#6366F1",["#818CF8","#38BDF8","#FACC15","#FFFFFF","#C084FC"]],
  ["spring_equinox","Spring Equinox","Hello Spring","🌺","Seasons & Fun","PETALS_FLOAT","03-19","03-22","#EC4899",["#F472B6","#4ADE80","#FDE68A","#FB7185","#FFFFFF"]],
  ["book_day","World Book Day","Love Reading","📚","Seasons & Fun","LEAVES_DRIFT","04-23","04-23","#B45309",["#F59E0B","#38BDF8","#FDE68A","#34D399","#FFFFFF"]],
  ["star_wars_day","Star Wars Day","May The 4th","🚀","Seasons & Fun","AURORA_STARS","05-04","05-04","#06B6D4",["#38BDF8","#A855F7","#FDE047","#FFFFFF","#EF4444"]],
  ["summer_solstice","Summer Solstice","Hello Summer","🌞","Seasons & Fun","AURORA_STARS","06-20","06-22","#F59E0B",["#FACC15","#FB923C","#38BDF8","#FFFFFF","#FDE047"]],
  ["autumn_equinox","Autumn Equinox","Hello Autumn","🍂","Seasons & Fun","LEAVES_DRIFT","09-21","09-24","#EA580C",["#F97316","#D97706","#DC2626","#FACC15","#92400E"]],
  ["coffee_day","Intl. Coffee Day","Coffee Time","☕","Seasons & Fun","DIYA_LANTERNS","10-01","10-01","#92400E",["#D97706","#F59E0B","#FDE68A","#78350F","#FFFFFF"]],
  ["space_week","World Space Week","Space Week","🪐","Seasons & Fun","AURORA_STARS","10-04","10-10","#6366F1",["#818CF8","#38BDF8","#C084FC","#FDE047","#FFFFFF"]],
  ["black_friday","Black Friday Deals","Mega Deals","🛍️","Seasons & Fun","CONFETTI_RAIN","11-27","11-29","#F59E0B",["#FACC15","#EF4444","#EC4899","#38BDF8","#FFFFFF"]],
  ["cyber_monday","Cyber Monday","Cyber Deals","⚡","Seasons & Fun","FIREWORKS_BURST","11-30","12-01","#06B6D4",["#22D3EE","#A855F7","#FACC15","#38BDF8","#FFFFFF"]],
  ["winter_solstice","Winter Solstice","Winter Magic","✨","Seasons & Fun","SNOW_FLAKES","12-20","12-22","#38BDF8",["#FFFFFF","#7DD3FC","#C084FC","#FDE68A","#E0F2FE"]]
].map(([id,name,badge,emoji,region,style,startMmDd,endMmDd,primary,palette]) => ({id,name,badgeText:`${emoji} ${badge}`,emoji,region,style,startMmDd,endMmDd,primary,palette}));

const REGIONS = ["All","Global","USA & Americas","India & South Asia","Europe","Asia-Pacific","Middle East & Africa","Seasons & Fun"];
let regionFilter = "All", previewDark = true, manualOffset = 0;
let schedules = JSON.parse(localStorage.getItem("tm_admin_fest_schedules") || "[]");

function toStartMs(dateStr) { return new Date(dateStr + "T00:00:00").getTime(); }
function toEndMs(dateStr) { return new Date(dateStr + "T23:59:59.999").getTime(); }
function isoDate(ms) { const d = new Date(ms); return d.toISOString().slice(0,10); }
function getPreset(id) { return FESTIVALS.find(f => f.id === id) || FESTIVALS[0]; }

function buildPayload() {
  return {
    version: 1,
    rotationIntervalSeconds: 120,
    updatedAtMs: Date.now(),
    schedules: schedules.map(s => {
      const p = getPreset(s.festivalId);
      return { ...s, name: p.name, effectStyle: p.style, primaryColor: p.primary, palette: p.palette, startDate: isoDate(s.startMs), endDate: isoDate(s.endMs) };
    })
  };
}

function saveLocal() {
  localStorage.setItem("tm_admin_fest_schedules", JSON.stringify(schedules));
  document.getElementById("jsonOut").value = JSON.stringify(buildPayload(), null, 2);
  renderSchedules();
}

function activeNow() {
  const now = Date.now();
  return schedules.filter(s => s.enabled && now >= s.startMs && now <= s.endMs);
}

function getPreviewFestival() {
  const act = activeNow();
  if (act.length) {
    const slot = (Math.floor(Date.now()/120000) + manualOffset) % act.length;
    const e = act[slot];
    const p = getPreset(e.festivalId);
    return { ...p, badgeText: e.customBadgeText || p.badgeText, rotLabel: act.length > 1 ? ` • ${slot+1}/${act.length}` : "" };
  }
  return null;
}

function renderRegions() {
  document.getElementById("regionChips").innerHTML = REGIONS.map(r => `<button class="chip ${r===regionFilter?'active':''}" onclick="setRegion('${r}')">${r}</button>`).join("");
}
function setRegion(r) { regionFilter = r; renderRegions(); renderCatalog(); }

function renderCatalog() {
  const q = document.getElementById("searchBox").value.trim().toLowerCase();
  const list = FESTIVALS.filter(f => (regionFilter==="All" || f.region===regionFilter) && (!q || f.name.toLowerCase().includes(q) || f.region.toLowerCase().includes(q) || f.style.toLowerCase().includes(q)));
  document.getElementById("catCount").textContent = `${list.length}/${FESTIVALS.length}`;
  document.getElementById("catalogGrid").innerHTML = list.map(f => `
    <div class="fest">
      <div class="row" style="justify-content:space-between;">
        <b>${f.emoji} ${f.name}</b>
        <span class="sub">${f.style.replace('_',' ')}</span>
      </div>
      <div class="sub">${f.region} • Default: ${f.startMmDd} to ${f.endMmDd}</div>
      <div class="dots">${f.palette.map(c=>`<span class="dot-c" style="background:${c}"></span>`).join("")}</div>
      <div class="controls">
        <button class="primary" onclick="quickSchedule('${f.id}')">+ Schedule Date</button>
      </div>
    </div>`).join("");
}

function quickSchedule(id) {
  const p = getPreset(id);
  const today = isoDate(Date.now());
  const nextWeek = isoDate(Date.now() + 6*86400000);
  schedules.unshift({ id: id+"_"+Date.now(), festivalId: id, customBadgeText: p.badgeText, startMs: toStartMs(today), endMs: toEndMs(nextWeek), enabled: true });
  saveLocal();
  renderCatalog();
  document.getElementById("statusMsg").textContent = `Scheduled ${p.name} (${today} to ${nextWeek}). Edit dates below anytime!`;
}

function updateSchedDate(id, field, val) {
  schedules = schedules.map(s => s.id===id ? { ...s, [field]: field==="startMs" ? toStartMs(val) : toEndMs(val) } : s);
  saveLocal();
}
function toggleSched(id) { schedules = schedules.map(s => s.id===id ? { ...s, enabled: !s.enabled } : s); saveLocal(); }
function removeSched(id) { schedules = schedules.filter(s => s.id!==id); saveLocal(); }

function renderSchedules() {
  document.getElementById("schedCount").textContent = schedules.length;
  const now = Date.now();
  document.getElementById("schedList").innerHTML = schedules.length ? schedules.map(s => {
    const p = getPreset(s.festivalId);
    const live = s.enabled && now >= s.startMs && now <= s.endMs;
    return `<div class="sched-item">
      <div>
        <b>${p.emoji} ${s.customBadgeText || p.name}</b> ${live ? '<span class="live-tag">LIVE NOW</span>' : ''}
        <div class="sub">${p.style} • Auto ON at 00:00, OFF after 23:59</div>
      </div>
      <div class="controls">
        <input type="date" value="${isoDate(s.startMs)}" onchange="updateSchedDate('${s.id}','startMs',this.value)" />
        <span>to</span>
        <input type="date" value="${isoDate(s.endMs)}" onchange="updateSchedDate('${s.id}','endMs',this.value)" />
        <button onclick="toggleSched('${s.id}')">${s.enabled ? 'ON' : 'OFF'}</button>
        <button class="danger" onclick="removeSched('${s.id}')">Delete</button>
      </div>
    </div>`;
  }).join("") : `<div class="sub">No custom schedules yet. Click <b>+ Schedule Date</b> on any festival below.</div>`;
  updatePreviewUI();
}

function updatePreviewUI() {
  const f = getPreviewFestival();
  const titleEl = document.getElementById("previewTitle");
  const badge = document.getElementById("navBadge");
  if (!f) {
    titleEl.textContent = "No active festival for today's date";
    badge.textContent = "Normal Mode";
    badge.style.display = "none";
  } else {
    titleEl.textContent = `${f.badgeText} • ${f.style}`;
    badge.style.display = "block";
    badge.textContent = f.badgeText + (f.rotLabel || "");
    badge.style.borderColor = f.primary;
  }
  const act = activeNow();
  const rotEl = document.getElementById("rotationStatus");
  const skipBtn = document.getElementById("skipBtn");
  if (act.length > 1) {
    const left = Math.max(0, Math.floor((120000 - (Date.now()%120000))/1000));
    rotEl.style.display = "inline-block";
    skipBtn.style.display = "inline-block";
    rotEl.textContent = `${act.length} ON • 2m Rotate (${Math.floor(left/60)}:${String(left%60).padStart(2,'0')})`;
  } else {
    rotEl.style.display = "none"; skipBtn.style.display = "none";
  }
}

document.getElementById("themeBtn").onclick = () => {
  previewDark = !previewDark;
  document.getElementById("previewShell").className = "preview-shell " + (previewDark ? "dark" : "light");
};
document.getElementById("skipBtn").onclick = () => { manualOffset++; updatePreviewUI(); };
document.getElementById("searchBox").oninput = renderCatalog;
document.querySelectorAll(".tab").forEach(btn => btn.onclick = () => {
  document.querySelectorAll(".tab").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
});
document.getElementById("copyBtn").onclick = async () => {
  await navigator.clipboard.writeText(JSON.stringify(buildPayload(), null, 2));
  document.getElementById("statusMsg").textContent = "Copied JSON! Paste into Firestore app_config/festival_nav (payloadJson field).";
};
const ADMIN_EMAILS = ["paresh10p@gmail.com", "paresh101p@gmail.com"];
let adminIdToken = sessionStorage.getItem("tm_fest_id_token") || "";
let adminApiKey = sessionStorage.getItem("tm_fest_api_key") || "";

function unlockStudio(token, apiKey) {
  adminIdToken = token;
  adminApiKey = apiKey;
  sessionStorage.setItem("tm_fest_id_token", token);
  sessionStorage.setItem("tm_fest_api_key", apiKey);
  document.getElementById("apiKey").value = apiKey;
  document.getElementById("authGate").classList.add("hidden");
  document.getElementById("adminApp").classList.remove("hidden");
}

function lockStudio(msg) {
  adminIdToken = "";
  sessionStorage.removeItem("tm_fest_id_token");
  sessionStorage.removeItem("tm_fest_api_key");
  document.getElementById("adminApp").classList.add("hidden");
  document.getElementById("authGate").classList.remove("hidden");
  document.getElementById("authErr").textContent = msg || "";
}

document.getElementById("authForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("authEmail").value.trim().toLowerCase();
  const password = document.getElementById("authPass").value;
  const apiKey = document.getElementById("authApiKey").value.trim();
  const errEl = document.getElementById("authErr");
  const btn = document.getElementById("authSubmitBtn");
  errEl.textContent = "";
  if (!ADMIN_EMAILS.includes(email)) {
    errEl.textContent = "Access denied: unauthorized email.";
    return;
  }
  btn.disabled = true;
  btn.textContent = "Verifying...";
  try {
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true })
    });
    const data = await res.json();
    if (!res.ok) {
      errEl.textContent = data.error?.message || `Login failed (HTTP ${res.status})`;
      return;
    }
    if (!ADMIN_EMAILS.includes((data.email || "").toLowerCase())) {
      errEl.textContent = "Access denied: unauthorized account.";
      return;
    }
    unlockStudio(data.idToken, apiKey);
  } catch (err) {
    errEl.textContent = "Network error while signing in.";
  } finally {
    btn.disabled = false;
    btn.textContent = "Unlock Admin Studio";
  }
});

document.getElementById("logoutBtn").onclick = () => lockStudio("Signed out.");
if (adminIdToken && adminApiKey) unlockStudio(adminIdToken, adminApiKey);

document.getElementById("pullBtn").onclick = async () => {
  const pid = document.getElementById("projId").value.trim();
  const key = document.getElementById("apiKey").value.trim() || adminApiKey;
  if (!key) { document.getElementById("statusMsg").textContent = "Enter Firebase Web API Key to pull directly."; return; }
  const headers = adminIdToken ? { "Authorization": `Bearer ${adminIdToken}` } : {};
  const res = await fetch(`https://firestore.googleapis.com/v1/projects/${pid}/databases/(default)/documents/app_config/festival_nav?key=${encodeURIComponent(key)}`, { headers });
  if (res.status === 401 || res.status === 403) { lockStudio("Session expired or unauthorized. Please sign in again."); return; }
  if (!res.ok) { document.getElementById("statusMsg").textContent = `Pull failed (HTTP ${res.status}). Check Firestore quota/rules.`; return; }
  const doc = await res.json();
  const payload = JSON.parse(doc.fields?.payloadJson?.stringValue || '{"schedules":[]}');
  schedules = payload.schedules || [];
  saveLocal();
  document.getElementById("statusMsg").textContent = `Pulled ${schedules.length} schedule(s) from cloud.`;
};
document.getElementById("pushBtn").onclick = async () => {
  const pid = document.getElementById("projId").value.trim();
  const key = document.getElementById("apiKey").value.trim() || adminApiKey;
  if (!key) { document.getElementById("statusMsg").textContent = "Enter Firebase Web API Key to push directly, or click Copy JSON."; return; }
  const headers = { "Content-Type": "application/json" };
  if (adminIdToken) headers["Authorization"] = `Bearer ${adminIdToken}`;
  const res = await fetch(`https://firestore.googleapis.com/v1/projects/${pid}/databases/(default)/documents/app_config/festival_nav?key=${encodeURIComponent(key)}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ fields: { payloadJson: { stringValue: JSON.stringify(buildPayload(), null, 2) }, updatedAtMs: { integerValue: String(Date.now()) } } })
  });
  if (res.status === 401 || res.status === 403) { lockStudio("Session expired or unauthorized. Please sign in again."); return; }
  document.getElementById("statusMsg").textContent = res.ok ? "Published to Firestore! User apps auto-sync within 6h." : `Push failed (HTTP ${res.status}). Check Firestore quota/admin rules.`;
};

// Live HTML5 Canvas rendering all 8 festival effect engines inside the nav pill
const canvas = document.getElementById("fxCanvas"), ctx = canvas.getContext("2d");
const seeds = Array.from({length:14}, (_,i)=>({x:0.08+(i*0.064), s:0.8+(i%4)*0.15, o:(i*0.23)%1, r:2+(i%3)*0.9, c:i%5}));
function draw(ts) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== w*dpr || canvas.height !== h*dpr) { canvas.width = w*dpr; canvas.height = h*dpr; }
  ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,w,h);
  const f = getPreviewFestival();
  if (!f) {
    requestAnimationFrame(draw);
    return;
  }
  const phase = (ts % 5200) / 5200;
  // top shimmer
  const sx = (-w*0.25) + w*1.5*((1-phase)%1);
  const grad = ctx.createLinearGradient(sx-90,0,sx+90,0);
  grad.addColorStop(0,"transparent"); grad.addColorStop(.5,f.primary); grad.addColorStop(1,"transparent");
  ctx.strokeStyle = grad; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0,1.5); ctx.lineTo(w,1.5); ctx.stroke();

  seeds.forEach((s,i)=>{
    const life = (phase*s.s + s.o) % 1;
    const alpha = Math.sin(life*Math.PI) * (previewDark ? .85 : .68);
    let col = f.palette[s.c % f.palette.length];
    if (!previewDark && col.toLowerCase()==="#ffffff") col = f.primary;
    ctx.globalAlpha = Math.max(0, alpha); ctx.fillStyle = col; ctx.strokeStyle = col;
    if (f.style==="SNOW_FLAKES") {
      const px = w*s.x + Math.sin(life*Math.PI*2)*8, py = h*(0.08+life*0.86);
      ctx.beginPath(); ctx.arc(px,py,s.r,0,Math.PI*2); ctx.fill();
    } else if (f.style==="DIYA_LANTERNS") {
      const px = w*s.x + Math.sin(life*Math.PI*2)*7, py = h*(0.92-life*0.82);
      ctx.beginPath(); ctx.ellipse(px,py,s.r*1.1,s.r*1.5,0,0,Math.PI*2); ctx.fill();
    } else if (f.style==="CONFETTI_RAIN") {
      const px = w*s.x + Math.cos(life*Math.PI*3)*9, py = h*(0.06+life*0.9);
      ctx.save(); ctx.translate(px,py); ctx.rotate(life*Math.PI*3); ctx.fillRect(-s.r*1.2,-s.r*.5,s.r*2.4,s.r); ctx.restore();
    } else if (f.style==="PETALS_FLOAT" || f.style==="LEAVES_DRIFT") {
      const px = w*s.x + Math.sin(life*Math.PI*2.4)*14, py = h*(0.06+life*0.88);
      ctx.save(); ctx.translate(px,py); ctx.rotate(life*Math.PI*2); ctx.beginPath(); ctx.ellipse(0,0,s.r*1.4,s.r*.7,0,0,Math.PI*2); ctx.fill(); ctx.restore();
    } else if (f.style==="HEARTS_BUBBLES") {
      const px = w*s.x + Math.sin(life*Math.PI*2)*6, py = h*(0.9-life*0.8);
      ctx.beginPath(); ctx.arc(px,py,s.r*1.1,0,Math.PI*2); ctx.fill();
    } else if (f.style==="FIREWORKS_BURST") {
      if (i < 3) {
        const cx = w*[.22,.54,.8][i], cy = h*[.38,.3,.42][i], loc = (phase*1.4 + i*.33)%1, rad = 4+loc*22;
        for(let k=0;k<8;k++){ const a=k*Math.PI/4; ctx.beginPath(); ctx.arc(cx+Math.cos(a)*rad, cy+Math.sin(a)*rad, 1.8, 0, Math.PI*2); ctx.fill(); }
      }
    } else {
      const px = w*s.x, py = h*(0.2 + s.o*0.65);
      ctx.beginPath(); ctx.arc(px,py,s.r*.9,0,Math.PI*2); ctx.fill();
    }
  });
  ctx.globalAlpha = 1;
  requestAnimationFrame(draw);
}

renderRegions(); renderCatalog(); saveLocal();
setInterval(updatePreviewUI, 1000);
requestAnimationFrame(draw);
