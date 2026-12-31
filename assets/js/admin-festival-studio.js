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
  ["world_cancer_day","World Cancer Day","Hope & Care","🎗️","Global","AURORA_STARS","02-04","02-04","#3B82F6",["#60A5FA","#A78BFA","#F472B6","#FFFFFF","#93C5FD"]],
  ["world_water_day","World Water Day","Save Water","💧","Global","HEARTS_BUBBLES","03-22","03-22","#0EA5E9",["#38BDF8","#7DD3FC","#2DD4BF","#FFFFFF","#0284C7"]],
  ["world_health_day","World Health Day","Stay Healthy","🩺","Global","AURORA_STARS","04-07","04-07","#10B981",["#34D399","#38BDF8","#FFFFFF","#6EE7B7","#14B8A6"]],
  ["world_book_day","World Book Day","Keep Reading","📚","Global","LEAVES_DRIFT","04-23","04-23","#8B5CF6",["#A78BFA","#FBBF24","#38BDF8","#FFFFFF","#F472B6"]],
  ["world_oceans_day","World Oceans Day","Clean Oceans","🌊","Global","HEARTS_BUBBLES","06-08","06-08","#0284C7",["#38BDF8","#2DD4BF","#06B6D4","#FFFFFF","#93C5FD"]],
  ["world_chocolate_day","World Chocolate Day","Sweet Day","🍫","Global","CONFETTI_RAIN","07-07","07-07","#B45309",["#D97706","#F59E0B","#FDE68A","#92400E","#FFFFFF"]],
  ["world_emoji_day","World Emoji Day","World Emoji Day","😎","Global","CONFETTI_RAIN","07-17","07-17","#F59E0B",["#FACC15","#F472B6","#38BDF8","#22C55E","#FFFFFF"]],
  ["world_photography_day","World Photography Day","Capture Moments","📸","Global","AURORA_STARS","08-19","08-19","#6366F1",["#818CF8","#38BDF8","#F472B6","#FFFFFF","#FDE047"]],
  ["world_tourism_day","World Tourism Day","Explore World","✈️","Global","CONFETTI_RAIN","09-27","09-27","#0EA5E9",["#38BDF8","#10B981","#F59E0B","#FFFFFF","#A78BFA"]],
  ["world_teachers_day","World Teachers' Day","Thank You Teachers","🎓","Global","PETALS_FLOAT","10-05","10-05","#2563EB",["#60A5FA","#FACC15","#FFFFFF","#34D399","#A78BFA"]],
  ["christmas_eve","Christmas Eve","Christmas Eve","🎄","Global","SNOW_FLAKES","12-23","12-24","#DC2626",["#FFFFFF","#EF4444","#22C55E","#FCD34D","#DBEAFE"]],
  ["christmas","Christmas","Merry Christmas","🎅","Global","SNOW_FLAKES","12-24","12-26","#DC2626",["#FFFFFF","#22C55E","#EF4444","#FDE047","#E0F2FE"]],
  // USA & Americas (20)
  ["mlk_day","MLK Jr. Day","MLK Day","✊","USA & Americas","AURORA_STARS","01-18","01-20","#6366F1",["#FCD34D","#818CF8","#FFFFFF","#38BDF8","#C7D2FE"]],
  ["groundhog_day","Groundhog Day","Groundhog Day","🌤️","USA & Americas","LEAVES_DRIFT","02-01","02-02","#D97706",["#FBBF24","#92400E","#A3E635","#FDE68A","#FFFFFF"]],
  ["super_bowl","Super Bowl Sunday","Game Day","🏈","USA & Americas","CONFETTI_RAIN","02-08","02-10","#EF4444",["#3B82F6","#EF4444","#FFFFFF","#F59E0B","#22C55E"]],
  ["presidents_day","Presidents' Day","Presidents' Day","🇺🇸","USA & Americas","FIREWORKS_BURST","02-15","02-17","#2563EB",["#EF4444","#FFFFFF","#3B82F6","#FCD34D","#60A5FA"]],
  ["mardi_gras","Mardi Gras","Mardi Gras","🎭","USA & Americas","CONFETTI_RAIN","02-09","02-09","#9333EA",["#A855F7","#FACC15","#22C55E","#FDE047","#C084FC"]],
  ["rio_carnival","Rio Carnival","Carnival Time","🎊","USA & Americas","CONFETTI_RAIN","02-13","02-18","#F59E0B",["#EC4899","#FACC15","#10B981","#38BDF8","#A855F7"]],
  ["st_patricks_usa","St. Patrick's Day","Happy St. Patrick's","☘️","USA & Americas","PETALS_FLOAT","03-16","03-17","#16A34A",["#22C55E","#4ADE80","#86EFAC","#FACC15","#ECFDF5"]],
  ["easter_sunday","Easter Sunday","Happy Easter","🐣","USA & Americas","PETALS_FLOAT","03-28","03-28","#EC4899",["#F9A8D4","#93C5FD","#FDE68A","#A7F3D0","#DDD6FE"]],
  ["cinco_de_mayo","Cinco de Mayo","Cinco de Mayo","🌮","USA & Americas","CONFETTI_RAIN","05-04","05-05","#16A34A",["#16A34A","#FFFFFF","#EF4444","#FACC15","#4ADE80"]],
  ["memorial_day","Memorial Day","Memorial Day","🎖️","USA & Americas","FIREWORKS_BURST","05-31","05-31","#1D4ED8",["#EF4444","#FFFFFF","#3B82F6","#93C5FD","#FDE68A"]],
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
  ["mahashivratri","Mahashivratri","Har Har Mahadev","🔱","India & South Asia","AURORA_STARS","03-06","03-06","#6366F1",["#818CF8","#38BDF8","#C084FC","#FDE68A","#FFFFFF"]],
  ["holi","Holi","Happy Holi","🎨","India & South Asia","PETALS_FLOAT","03-21","03-22","#EC4899",["#EC4899","#FACC15","#22C55E","#38BDF8","#A855F7"]],
  ["ugadi_gudi","Ugadi / Gudi Padwa","Happy Ugadi","🌸","India & South Asia","PETALS_FLOAT","03-19","03-20","#F59E0B",["#F97316","#FACC15","#22C55E","#FB7185","#FFFFFF"]],
  ["ram_navami","Ram Navami","Happy Ram Navami","🏹","India & South Asia","DIYA_LANTERNS","04-15","04-15","#F97316",["#FB923C","#FACC15","#EF4444","#FDE68A","#FFFFFF"]],
  ["baisakhi","Baisakhi","Happy Baisakhi","🌾","India & South Asia","CONFETTI_RAIN","04-13","04-14","#F59E0B",["#FACC15","#F97316","#22C55E","#EC4899","#FFFFFF"]],
  ["buddha_purnima","Buddha Purnima","Buddha Purnima","🪷","India & South Asia","DIYA_LANTERNS","05-01","05-02","#F59E0B",["#FDE68A","#FBBF24","#FDA4AF","#FFFFFF","#DDD6FE"]],
  ["independence_day_in","Independence Day (IN)","Happy Independence","🇮🇳","India & South Asia","FIREWORKS_BURST","08-14","08-15","#F97316",["#FF9933","#FFFFFF","#138808","#3B82F6","#FDE047"]],
  ["raksha_bandhan","Raksha Bandhan","Happy Rakhi","🧵","India & South Asia","HEARTS_BUBBLES","08-17","08-17","#EC4899",["#F472B6","#FACC15","#F97316","#A855F7","#FFFFFF"]],
  ["onam","Onam","Happy Onam","🌼","India & South Asia","PETALS_FLOAT","08-24","08-28","#EAB308",["#FACC15","#F97316","#22C55E","#FFFFFF","#EC4899"]],
  ["janmashtami","Janmashtami","Happy Janmashtami","🦚","India & South Asia","AURORA_STARS","08-25","08-25","#2563EB",["#38BDF8","#14B8A6","#FACC15","#8B5CF6","#FFFFFF"]],
  ["ganesh_chaturthi","Ganesh Chaturthi","Ganpati Bappa","🐘","India & South Asia","PETALS_FLOAT","09-04","09-14","#F97316",["#F97316","#FACC15","#EF4444","#EC4899","#FFFFFF"]],
  ["navratri","Navratri & Durga Puja","Happy Navratri","🪔","India & South Asia","DIYA_LANTERNS","09-30","10-08","#E11D48",["#F97316","#FACC15","#EC4899","#A855F7","#FFFFFF"]],
  ["dussehra","Dussehra","Happy Dussehra","✨","India & South Asia","FIREWORKS_BURST","10-09","10-09","#F59E0B",["#F97316","#EF4444","#FACC15","#FFFFFF","#FDE68A"]],
  ["diwali","Diwali","Happy Diwali","🪔","India & South Asia","DIYA_LANTERNS","10-27","10-31","#F59E0B",["#FCD34D","#F97316","#FB7185","#FACC15","#FFFFFF"]],
  ["chhath_puja","Chhath Puja","Happy Chhath","🌅","India & South Asia","DIYA_LANTERNS","11-02","11-05","#F97316",["#FBBF24","#F97316","#EF4444","#FDE68A","#FFFFFF"]],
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
  ["mid_autumn","Mid-Autumn Festival","Mid-Autumn","🥮","Asia-Pacific","DIYA_LANTERNS","09-15","09-15","#F59E0B",["#FDE68A","#F59E0B","#FB923C","#FFFFFF","#FCD34D"]],
  ["chuseok","Chuseok (Korea)","Happy Chuseok","🌕","Asia-Pacific","LEAVES_DRIFT","09-24","09-27","#D97706",["#FDE68A","#F59E0B","#EA580C","#FFFFFF","#FBBF24"]],
  ["loy_krathong","Loy Krathong (TH)","Loy Krathong","🕯️","Asia-Pacific","DIYA_LANTERNS","11-23","11-25","#F59E0B",["#FCD34D","#FB923C","#F472B6","#2DD4BF","#FFFFFF"]],
  // Middle East & Africa (10)
  ["ramadan","Ramadan Kareem","Ramadan Kareem","🌙","Middle East & Africa","AURORA_STARS","02-08","03-08","#10B981",["#FCD34D","#34D399","#FDE68A","#2DD4BF","#FFFFFF"]],
  ["eid_al_fitr","Eid al-Fitr","Eid Mubarak","🌙","Middle East & Africa","AURORA_STARS","03-09","03-10","#059669",["#FCD34D","#10B981","#FFFFFF","#2DD4BF","#F59E0B"]],
  ["nowruz","Nowruz (Persian NY)","Happy Nowruz","🌷","Middle East & Africa","PETALS_FLOAT","03-20","03-22","#16A34A",["#22C55E","#F472B6","#FACC15","#38BDF8","#FFFFFF"]],
  ["eid_al_adha","Eid al-Adha","Eid al-Adha","✨","Middle East & Africa","DIYA_LANTERNS","05-16","05-17","#0D9488",["#FCD34D","#2DD4BF","#F59E0B","#FFFFFF","#34D399"]],
  ["purim","Purim","Happy Purim","🎭","Middle East & Africa","CONFETTI_RAIN","03-23","03-23","#7C3AED",["#A855F7","#FACC15","#EC4899","#38BDF8","#FFFFFF"]],
  ["passover","Passover","Happy Passover","🌿","Middle East & Africa","AURORA_STARS","04-22","04-29","#2563EB",["#60A5FA","#FCD34D","#FFFFFF","#38BDF8","#DBEAFE"]],
  ["rosh_hashanah","Rosh Hashanah","Shana Tova","🍯","Middle East & Africa","LEAVES_DRIFT","10-01","10-03","#D97706",["#FCD34D","#F59E0B","#DC2626","#FFFFFF","#FDE68A"]],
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
const ADMIN_EMAILS = ["paresh10p@gmail.com"];
const FIREBASE_PROJECT_ID = "toolsmaya-web-46cb8";
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
let regionFilter = "All", previewDark = true;
let schedules = JSON.parse(localStorage.getItem("tm_admin_fest_schedules") || "[]");
let adminIdToken = sessionStorage.getItem("tm_fest_id_token") || "";
let adminApiKey = sessionStorage.getItem("tm_fest_api_key") || "";
let syncTimer = null;
let cloudSchedules = [];
let cloudDocUpdatedAt = 0;
let lastLocalEditAt = Number(localStorage.getItem("tm_admin_local_edit_at") || 0);
let localDirty = localStorage.getItem("tm_admin_pending_sync") === "1";

function toStartMs(d) { return new Date(d + "T00:00:00").getTime(); }
function toEndMs(d) { return new Date(d + "T23:59:59.999").getTime(); }
function isoDate(ms) { return new Date(ms).toISOString().slice(0, 10); }
function getPreset(id) { return FESTIVALS.find(f => f.id === id) || FESTIVALS[0]; }
function getSchedule(id) { return schedules.find(s => s.festivalId === id) || null; }

function fmtShort(dStr) {
  const [y, m, d] = dStr.split("-").map(Number);
  return `${String(d).padStart(2, "0")} ${MONTHS[m - 1]} ${y}`;
}

// Compute the festival's 2027 occurrence date range (cross-year handled for Dec -> Jan)
function get2027Range(f) {
  const sYear = f.endMmDd < f.startMmDd ? 2026 : 2027;
  return { startDate: `${sYear}-${f.startMmDd}`, endDate: `2027-${f.endMmDd}` };
}

// Compute active display window: 3 days BEFORE start -> 1 day AFTER end (min 5 days for a 1-day festival)
function shiftDateStr(dStr, days) {
  const [y, m, d] = dStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}
function get2027ActiveWindow(f) {
  const r = get2027Range(f);
  return {
    startDate: shiftDateStr(r.startDate, -3),
    endDate: shiftDateStr(r.endDate, 1),
  };
}

// Sort by closest upcoming date from today
function daysUntilNext(f) {
  const now = new Date();
  const todayMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const r27 = get2027Range(f);
  const sMs = toStartMs(r27.startDate);
  const eMs = toEndMs(r27.endDate);
  if (todayMs >= sMs && todayMs <= eMs) return -1; // Currently happening right now -> very top!
  if (sMs >= todayMs) return Math.round((sMs - todayMs) / 86400000);
  // If already passed in 2027, roll forward to 2028 for sorting
  const nextStart = toStartMs(`${2028}-${f.startMmDd}`);
  return Math.round((nextStart - todayMs) / 86400000);
}

function buildPayload() {
  return {
    version: 1,
    rotationIntervalSeconds: 120,
    updatedAtMs: Date.now(),
    schedules: schedules.filter(s => s.enabled).map(s => {
      const p = getPreset(s.festivalId);
      return { ...s, name: p.name, effectStyle: p.style, primaryColor: p.primary, palette: p.palette, startDate: isoDate(s.startMs), endDate: isoDate(s.endMs) };
    })
  };
}

function setSyncStatus(text, isWarn) {
  const el = document.getElementById("syncPill");
  el.textContent = text;
  el.className = "sync-pill" + (isWarn ? " warn" : "");
}

async function loadCloudSchedules() {
  if (!adminIdToken || !adminApiKey) return;
  try {
    const res = await fetch(`https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/app_config/festival_nav?key=${encodeURIComponent(adminApiKey)}`, {
      headers: { Authorization: `Bearer ${adminIdToken}` }
    });
    if (!res.ok) return;
    const doc = await res.json();
    const raw = doc?.fields?.payloadJson?.stringValue;
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.schedules)) return;
    const docUpdate = Number(parsed.updatedAtMs || doc?.fields?.updatedAtMs?.integerValue || 0);
    cloudDocUpdatedAt = docUpdate;
    const remote = parsed.schedules.map(x => ({ ...x, enabled: x.enabled !== false }));

    // Never lose an unsynced local tick on refresh: if local edit is newer than cloud doc, push it instead.
    if (localDirty && lastLocalEditAt > docUpdate + 1500) {
      setSyncStatus("Re-syncing pending changes...", true);
      saveAndAutoSync();
      return;
    }
    localDirty = false;
    lastLocalEditAt = 0;
    localStorage.removeItem("tm_admin_pending_sync");
    localStorage.removeItem("tm_admin_local_edit_at");
    cloudSchedules = remote;
    schedules = remote.map(x => ({ ...x }));
    localStorage.setItem("tm_admin_fest_schedules", JSON.stringify(schedules));
    renderCatalog();
    document.getElementById("jsonOut").value = JSON.stringify(buildPayload(), null, 2);
    document.getElementById("schedCount").textContent = schedules.filter(x => x.enabled).length;
    refreshStatusBadges();
  } catch (e) {
    // keep local copy if cloud read fails
  }
}

function saveAndAutoSync() {
  lastLocalEditAt = Date.now();
  localDirty = true;
  localStorage.setItem("tm_admin_local_edit_at", String(lastLocalEditAt));
  localStorage.setItem("tm_admin_pending_sync", "1");
  localStorage.setItem("tm_admin_fest_schedules", JSON.stringify(schedules));
  const payload = buildPayload();
  document.getElementById("jsonOut").value = JSON.stringify(payload, null, 2);
  document.getElementById("schedCount").textContent = schedules.filter(s => s.enabled).length;
  refreshStatusBadges();
  if (!adminIdToken || !adminApiKey) {
    setSyncStatus("Saved locally (Sign in to auto-sync)", true);
    return;
  }
  setSyncStatus("Syncing...", true);
  clearTimeout(syncTimer);
  syncTimer = setTimeout(async () => {
    try {
      const bodyPayload = JSON.stringify(payload, null, 2);
      const res = await fetch(`https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents/app_config/festival_nav?key=${encodeURIComponent(adminApiKey)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${adminIdToken}` },
        body: JSON.stringify({ fields: { payloadJson: { stringValue: bodyPayload }, updatedAtMs: { integerValue: String(Date.now()) } } })
      });
      if (res.status === 401 || res.status === 403) {
        lockStudio("Session expired. Sign in again to auto-sync.");
        return;
      }
      if (res.ok) {
        localDirty = false;
        localStorage.removeItem("tm_admin_pending_sync");
        cloudDocUpdatedAt = Date.now();
        cloudSchedules = payload.schedules.map(x => ({ ...x, enabled: x.enabled !== false }));
        setSyncStatus("Auto-Synced to App", false);
      } else {
        setSyncStatus(`Sync failed (HTTP ${res.status})`, true);
      }
      refreshStatusBadges();
    } catch (e) {
      setSyncStatus("Offline - saved locally, will retry", true);
      refreshStatusBadges();
    }
  }, 600);
}

window.updateFestivalDate = (id, field, val) => {
  if (!val) return;
  const p = getPreset(id);
  const def = get2027Range(p);
  let s = getSchedule(id);
  if (!s) {
    s = { id: `${id}_${Date.now()}`, festivalId: id, customBadgeText: p.badgeText, startMs: toStartMs(def.startDate), endMs: toEndMs(def.endDate), enabled: true };
    schedules.push(s);
  }
  s[field] = field === "startMs" ? toStartMs(val) : toEndMs(val);
  s.enabled = true;
  saveAndAutoSync();
  renderCatalog();
};

window.toggleFestival = (id, checked) => {
  const p = getPreset(id);
  const def = get2027Range(p);
  let s = getSchedule(id);
  if (!s) {
    s = { id: `${id}_${Date.now()}`, festivalId: id, customBadgeText: p.badgeText, startMs: toStartMs(def.startDate), endMs: toEndMs(def.endDate), enabled: checked };
    schedules.push(s);
  } else {
    s.enabled = checked;
  }
  saveAndAutoSync();
  renderCatalog();
};

window.setRegion = (r) => { regionFilter = r; renderRegions(); renderCatalog(); };

function renderRegions() {
  document.getElementById("regionChips").innerHTML = REGIONS.map(r =>
    `<button class="chip ${r === regionFilter ? "active" : ""}" data-region="${r}">${r}</button>`
  ).join("");
}

function buildMascotSvg(f) {
  const n = (f.id + " " + f.name).toLowerCase();
  const coat = f.primary || "#10b981";
  const accent = (f.palette && f.palette[0]) || "#fde047";
  const trim = (f.palette && f.palette[2]) || "#ffffff";
  let hat = `<path d="M8 10 Q15 1 22 10 Z" fill="${coat}" stroke="#0f172a" stroke-width="1"/><circle cx="15" cy="2.5" r="2" fill="${accent}"/>`;
  if (n.includes("christmas") || n.includes("winter")) {
    hat = `<path d="M7 11 Q13 0 24 9 L22 11 Z" fill="#dc2626" stroke="#7f1d1d" stroke-width=".8"/><rect x="7" y="9.5" width="16" height="3" rx="1.5" fill="#ffffff"/><circle cx="24" cy="9" r="2.2" fill="#ffffff"/>`;
  } else if (n.includes("diwali") || n.includes("dipavali") || f.style === "DIYA_LANTERNS") {
    hat = `<path d="M8 10 Q15 3 22 10 Z" fill="#f59e0b" stroke="#92400e" stroke-width=".8"/><circle cx="15" cy="6.2" r="2" fill="#fef08a"/><rect x="8" y="9.2" width="14" height="2" rx="1" fill="#fde68a"/>`;
  } else if (n.includes("halloween")) {
    hat = `<ellipse cx="15" cy="10.5" rx="9" ry="2" fill="#1e1b4b"/><path d="M10 10.5 L15 0.5 L20 10.5 Z" fill="#312e81"/><rect x="11" y="8" width="8" height="2" fill="#f97316"/>`;
  } else if (n.includes("easter")) {
    hat = `<ellipse cx="11.5" cy="5.5" rx="2.2" ry="5" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".7"/><ellipse cx="18.5" cy="5.5" rx="2.2" ry="5" fill="#f8fafc" stroke="#cbd5e1" stroke-width=".7"/><ellipse cx="11.5" cy="5.8" rx="1" ry="3" fill="#f9a8d4"/><ellipse cx="18.5" cy="5.8" rx="1" ry="3" fill="#f9a8d4"/>`;
  } else if (n.includes("new_year") || n.includes("new year") || f.style === "FIREWORKS_BURST") {
    hat = `<path d="M9.5 10.5 L15 1 L20.5 10.5 Z" fill="${coat}" stroke="#ffffff" stroke-width=".7"/><circle cx="15" cy="1.2" r="2" fill="#fde047"/><path d="M11 7 L19 7" stroke="${accent}" stroke-width="1.3"/>`;
  } else if (n.includes("eid") || n.includes("ramadan")) {
    hat = `<path d="M8.5 10.5 Q15 4 21.5 10.5 Z" fill="#059669" stroke="#fde68a" stroke-width=".8"/><circle cx="15" cy="6.8" r="1.8" fill="#fde047"/>`;
  }
  return `<svg viewBox="0 0 30 34" aria-hidden="true">
    <g class="m-leg-a"><rect x="10.5" y="24" width="3.6" height="7" rx="1.8" fill="#1e293b"/><ellipse cx="12.3" cy="31" rx="2.8" ry="1.4" fill="${accent}"/></g>
    <g class="m-leg-b"><rect x="15.9" y="24" width="3.6" height="7" rx="1.8" fill="#1e293b"/><ellipse cx="17.7" cy="31" rx="2.8" ry="1.4" fill="${accent}"/></g>
    <g class="m-arm-a"><rect x="6.2" y="16.5" width="3.2" height="7" rx="1.6" fill="${coat}"/></g>
    <g class="m-arm-b"><rect x="20.6" y="16.5" width="3.2" height="7" rx="1.6" fill="${coat}"/></g>
    <rect x="9" y="15.5" width="12" height="10" rx="4" fill="${coat}" stroke="rgba(255,255,255,.55)" stroke-width=".8"/>
    <rect x="9" y="20.5" width="12" height="2" fill="${accent}"/>
    <circle cx="15" cy="12" r="5.6" fill="#fde2c4" stroke="#d97706" stroke-width=".5"/>
    <circle cx="13.2" cy="12" r=".85" fill="#0f172a"/>
    <circle cx="16.8" cy="12" r=".85" fill="#0f172a"/>
    <circle cx="11.8" cy="13.2" r="1" fill="#fb7185" opacity=".6"/>
    <circle cx="18.2" cy="13.2" r="1" fill="#fb7185" opacity=".6"/>
    <path d="M13.6 14.2 Q15 15.6 16.4 14.2" fill="none" stroke="#92400e" stroke-width=".8" stroke-linecap="round"/>
    <rect x="10.2" y="15.3" width="9.6" height="1.8" rx=".9" fill="${trim}" opacity=".85"/>
    ${hat}
  </svg>`;
}

function renderCatalog() {
  const q = document.getElementById("searchBox").value.trim().toLowerCase();
  const list = FESTIVALS
    .filter(f => (regionFilter === "All" || f.region === regionFilter) && (!q || f.name.toLowerCase().includes(q) || f.region.toLowerCase().includes(q) || f.style.toLowerCase().includes(q)))
    .sort((a, b) => daysUntilNext(a) - daysUntilNext(b));
  document.getElementById("catCount").textContent = `${list.length}/${FESTIVALS.length}`;
  const now = Date.now();
  document.getElementById("catalogGrid").innerHTML = list.map(f => {
    const s = getSchedule(f.id);
    const r27 = get2027Range(f);
    const startVal = s ? isoDate(s.startMs) : r27.startDate;
    const endVal = s ? isoDate(s.endMs) : r27.endDate;
    const isOn = !!(s && s.enabled);
    const isLive = isOn && now >= s.startMs && now <= s.endMs;
    const dLeft = daysUntilNext(f);
    const countdown = dLeft < 0 ? "Happening now" : dLeft === 0 ? "Today" : `In ${dLeft} day${dLeft === 1 ? "" : "s"}`;
    const cls = isLive ? "fest-card live" : (isOn ? "fest-card scheduled" : "fest-card");
    const tag = `<div class="card-badges" data-badges="${f.id}"></div>`;
    return `<div class="${cls}">
      <div class="card-head">
        <div>
          <div class="card-title">${f.emoji} ${f.name}</div>
          <div class="sub">${f.region} • ${f.style.replace("_", " ")}</div>
          <div class="date-2027">2027: ${fmtShort(r27.startDate)} – ${fmtShort(r27.endDate)}</div>
        </div>
        ${tag}
      </div>
      <div class="glassy-wrap" style="--fest-c1:${f.primary};--fest-c2:${(f.palette && f.palette[1]) || f.primary};">
        <div class="mascot-walker" data-id="${f.id}">
          <span class="mascot-prop">${f.emoji || "✨"}</span>
          <span class="mascot-zzz">Z</span>
          <span class="mascot-zzz z2">z</span>
          <img src="/assets/maya-3d/walk.webp" alt="Maya 3D" loading="lazy" />
        </div>
        <canvas class="fx-overflow mini-fx" data-id="${f.id}"></canvas>
        <div class="glassy-pill" data-active-tab="0" style="--dome-x:10%;">
          <div class="g-dome"></div>
          <button type="button" class="g-tab active" data-tab-idx="0"><svg viewBox="0 0 24 24"><path d="M12 3l8 7v10a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1V10l8-7z"/></svg><span>Home</span><div class="g-dot"></div></button>
          <button type="button" class="g-tab" data-tab-idx="1"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm2.2 12.2L8 16l1.8-6.2L16 8l-1.8 6.2z"/></svg><span>Explore</span><div class="g-dot"></div></button>
          <button type="button" class="g-tab" data-tab-idx="2"><svg viewBox="0 0 24 24"><path d="M19 18l2 1V5a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2h10a2 2 0 0 1 2 2v11zM15 7H5a2 2 0 0 0-2 2v12l7-3 7 3V9a2 2 0 0 0-2-2z"/></svg><span>Saved</span><div class="g-dot"></div></button>
          <button type="button" class="g-tab is-maya" data-tab-idx="3"><div class="g-maya-orb">✦</div><span>Maya</span><div class="g-dot"></div></button>
          <button type="button" class="g-tab" data-tab-idx="4"><svg viewBox="0 0 24 24"><path d="M19.14 12.94a7.43 7.43 0 0 0 .05-.94 7.43 7.43 0 0 0-.05-.94l2.03-1.58a.5.5 0 0 0 .12-.61l-1.92-3.32a.5.5 0 0 0-.59-.22l-2.39.96a7.14 7.14 0 0 0-1.63-.94l-.36-2.54a.49.49 0 0 0-.48-.41h-3.84a.49.49 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.56-1.63.94l-2.39-.96a.5.5 0 0 0-.59.22L2.7 8.87a.5.5 0 0 0 .12.61l2.03 1.58a7.43 7.43 0 0 0-.05.94c0 .32.02.64.05.94l-2.03 1.58a.5.5 0 0 0-.12.61l1.92 3.32c.13.22.39.3.59.22l2.39-.96c.5.38 1.04.7 1.63.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .43-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.63-.94l2.39.96c.22.08.46 0 .59-.22l1.92-3.32a.5.5 0 0 0-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/></svg><span>Settings</span><div class="g-dot"></div></button>
        </div>
      </div>
      <div class="date-row">
        <input type="date" value="${startVal}" data-date-id="${f.id}" data-date-field="startMs" />
        <span class="sub">to</span>
        <input type="date" value="${endVal}" data-date-id="${f.id}" data-date-field="endMs" />
      </div>
      <div class="card-foot">
        <div class="dots">${f.palette.map(c => `<span class="dot-c" style="background:${c}"></span>`).join("")}</div>
        <label class="toggle-lbl"><input type="checkbox" ${isOn ? "checked" : ""} data-toggle-id="${f.id}" /> <span class="toggle-txt">${isOn ? "Auto ON" : "Off"}</span></label>
      </div>
    </div>`;
  }).join("");
  observeCanvases();
  refreshStatusBadges();
}

const visibleCanvases = new Set();
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (en.isIntersecting) visibleCanvases.add(en.target);
    else visibleCanvases.delete(en.target);
  });
}, { rootMargin: "160px" });

function observeCanvases() {
  visibleCanvases.clear();
  io.disconnect();
  document.querySelectorAll("canvas.mini-fx").forEach(c => io.observe(c));
}

// 3D depth particles for every distinct festival engine
const seeds = Array.from({ length: 18 }, (_, i) => ({
  x: 0.05 + (i * 0.053) % 0.9,
  z: 0.35 + ((i * 0.37) % 0.65), // 3D depth layer
  s: 0.7 + (i % 5) * 0.14,
  o: (i * 0.19) % 1,
  r: 2.0 + (i % 3) * 0.9,
  c: i % 5
}));

const MAYA_CLIPS = {
  walk: "/assets/maya-3d/walk.webp",
  walk2: "/assets/maya-3d/walk2.webp",
  walk3: "/assets/maya-3d/walk3.webp",
  smilewalk: "/assets/maya-3d/smilewalk.webp",
  run: "/assets/maya-3d/run.webp",
  wave: "/assets/maya-3d/wave.webp",
  namaste: "/assets/maya-3d/namaste.webp",
  point: "/assets/maya-3d/point.webp",
  hair: "/assets/maya-3d/hair.webp",
  dance: "/assets/maya-3d/dance.webp",
  dancestep: "/assets/maya-3d/dancestep.webp",
  spin: "/assets/maya-3d/spin.webp",
  dupatta: "/assets/maya-3d/dupatta.webp",
  sit: "/assets/maya-3d/sit.webp",
  lotus: "/assets/maya-3d/lotus.webp",
  sitfloor: "/assets/maya-3d/sitfloor.webp",
  fall1: "/assets/maya-3d/fall1.webp",
  fall2: "/assets/maya-3d/fall2.webp",
};
const MAYA_AUTO_MODES = Object.keys(MAYA_CLIPS).filter(m => m !== "fall1" && m !== "fall2");
const MAYA_SIT_MODES = new Set(["sit", "lotus", "sitfloor", "smilewalk"]);
const mascotState = new Map();
function updateMascot(walker, id, dt) {
  let st = mascotState.get(id);
  if (!st) {
    const seed = ((id.charCodeAt(0) || 1) * 17) % 62;
    const startMode = MAYA_AUTO_MODES[((id.charCodeAt(1) || 0) + seed) % MAYA_AUTO_MODES.length];
    st = { x: 12 + seed, dir: Math.random() > 0.5 ? 1 : -1, mode: startMode, timer: 2.8 + Math.random() * 2.2 };
    mascotState.set(id, st);
    const img = walker.querySelector("img");
    if (img) img.src = MAYA_CLIPS[st.mode];
  }
  st.timer -= dt;
  if (st.timer <= 0) {
    const choices = MAYA_AUTO_MODES.filter(m => m !== st.mode);
    const next = choices[Math.floor(Math.random() * choices.length)];
    st.mode = next;
    if (next !== "walk" && next !== "walk2") st.x = 12 + Math.random() * 62;
    st.timer = MAYA_SIT_MODES.has(st.mode) ? 4.0 : 3.2 + Math.random() * 1.6;
    if (st.mode === "walk" && Math.random() < 0.45) st.dir *= -1;
    const img = walker.querySelector("img");
    if (img && img.getAttribute("src") !== MAYA_CLIPS[st.mode]) img.src = MAYA_CLIPS[st.mode];
  }
  if (st.mode === "walk") {
    st.x += st.dir * 4 * dt;
    if (st.x < 14) { st.x = 14; st.dir = 1; }
    if (st.x > 66) { st.x = 66; st.dir = -1; }
  }
  walker.classList.toggle("is-sit", MAYA_SIT_MODES.has(st.mode));
  walker.style.left = st.x.toFixed(1) + "%";
  const img = walker.querySelector("img");
  if (img) {
    if (st.mode === "walk") {
      img.style.transform = `scaleX(${st.dir})`;
    } else if (st.mode === "sit") {
      img.style.transform = "translateY(34px)";
    } else if (MAYA_SIT_MODES.has(st.mode)) {
      img.style.transform = "translateY(14px)";
    } else {
      img.style.transform = "none";
    }
  }
}

let lastTs = 0;
function drawAll(ts) {
  const dt = lastTs ? Math.min(0.05, (ts - lastTs) * 0.001) : 0.016;
  lastTs = ts;
  const t = ts * 0.001;
  visibleCanvases.forEach((canvas) => {
    const f = getPreset(canvas.dataset.id);
    const walker = canvas.parentElement.querySelector(".mascot-walker");
    if (walker) updateMascot(walker, f.id, dt);
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== w * dpr || canvas.height !== h * dpr) { canvas.width = w * dpr; canvas.height = h * dpr; }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // 3D glass wave & ambient rim glow under active tab
    const waveX = w * (0.16 + Math.sin(t * 1.1) * 0.04);
    const bgGlow = ctx.createRadialGradient(waveX, h * 0.95, 2, waveX, h * 0.75, w * 0.34);
    bgGlow.addColorStop(0, f.primary + "66");
    bgGlow.addColorStop(0.55, f.primary + "18");
    bgGlow.addColorStop(1, "transparent");
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, w, h);

    // Distinct 3D effect engine per festival style
    if (f.style === "AURORA_STARS") {
      // Flowing 3D northern lights ribbons + 4-point twinkling star flares
      for (let b = 0; b < 3; b++) {
        ctx.beginPath();
        const col = f.palette[b % f.palette.length];
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 10 - b * 2;
        for (let x = 0; x <= w; x += 6) {
          const y = h * (0.38 + b * 0.14) + Math.sin(x * 0.025 + t * (1.2 + b * 0.3) + b) * 11;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      seeds.slice(0, 10).forEach((s, i) => {
        const px = w * s.x, py = h * (0.18 + s.o * 0.65);
        const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * 2.5 + i));
        const r = (3 + s.z * 3) * tw;
        ctx.globalAlpha = tw * 0.95;
        ctx.fillStyle = f.palette[s.c % f.palette.length];
        ctx.beginPath();
        ctx.moveTo(px, py - r); ctx.lineTo(px + r * 0.28, py - r * 0.28);
        ctx.lineTo(px + r, py); ctx.lineTo(px + r * 0.28, py + r * 0.28);
        ctx.lineTo(px, py + r); ctx.lineTo(px - r * 0.28, py + r * 0.28);
        ctx.lineTo(px - r, py); ctx.lineTo(px - r * 0.28, py - r * 0.28);
        ctx.closePath(); ctx.fill();
      });
    } else if (f.style === "FIREWORKS_BURST") {
      // 3D starburst trails + shockwave rings
      for (let b = 0; b < 3; b++) {
        const loc = (t * 0.62 + b * 0.33) % 1;
        const bx = w * [0.22, 0.54, 0.80][b];
        const by = h * [0.40, 0.30, 0.44][b];
        const rad = 4 + loc * 26;
        const fade = Math.max(0, 1 - loc);
        // Shockwave ring
        ctx.strokeStyle = f.palette[b % f.palette.length];
        ctx.globalAlpha = fade * 0.35;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(bx, by, rad * 0.75, 0, Math.PI * 2); ctx.stroke();
        // 3D spark rays
        for (let k = 0; k < 12; k++) {
          const a = k * (Math.PI * 2 / 12) + b * 0.3;
          const x1 = bx + Math.cos(a) * rad * 0.35;
          const y1 = by + Math.sin(a) * rad * 0.35 + loc * loc * 5;
          const x2 = bx + Math.cos(a) * rad;
          const y2 = by + Math.sin(a) * rad + loc * loc * 10;
          ctx.strokeStyle = f.palette[(k + b) % f.palette.length];
          ctx.globalAlpha = fade * 0.95;
          ctx.lineWidth = 1.8 * fade + 0.5;
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        }
      }
    } else if (f.style === "DIYA_LANTERNS") {
      // 3D rising glowing lanterns with warm flame core
      seeds.slice(0, 9).forEach((s, i) => {
        const life = (t * 0.18 * s.s + s.o) % 1;
        const px = w * s.x + Math.sin(life * Math.PI * 2 + i) * 7 * s.z;
        const py = h * (1.05 - life * 1.15);
        const sz = (3.5 + s.z * 3.5);
        const alpha = Math.sin(life * Math.PI);
        const halo = ctx.createRadialGradient(px, py, 0.5, px, py, sz * 2.4);
        halo.addColorStop(0, "#fff7ed");
        halo.addColorStop(0.35, f.palette[s.c % f.palette.length] + "cc");
        halo.addColorStop(1, "transparent");
        ctx.globalAlpha = alpha * 0.95;
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(px, py, sz * 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fef3c7";
        ctx.beginPath(); ctx.ellipse(px, py, sz * 0.55, sz * 0.78, 0, 0, Math.PI * 2); ctx.fill();
      });
    } else if (f.style === "CONFETTI_RAIN") {
      // 3D tumbling metallic ribbons (simulated X/Y flip!)
      seeds.forEach((s, i) => {
        const life = (t * 0.28 * s.s + s.o) % 1;
        const px = w * s.x + Math.sin(life * Math.PI * 3 + i) * 8 * s.z;
        const py = h * (-0.1 + life * 1.2);
        const flip = Math.cos(t * 5 + i * 1.7);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * 2.2 + i);
        ctx.scale(flip, 1);
        ctx.globalAlpha = 0.9 * s.z;
        ctx.fillStyle = Math.abs(flip) > 0.7 ? "#ffffff" : f.palette[s.c % f.palette.length];
        ctx.fillRect(-s.r * 1.3 * s.z, -s.r * 0.45 * s.z, s.r * 2.6 * s.z, s.r * 0.9 * s.z);
        ctx.restore();
      });
    } else if (f.style === "SNOW_FLAKES") {
      // 3D crystalline rotating snowflakes with depth
      seeds.slice(0, 14).forEach((s, i) => {
        const life = (t * 0.22 * s.s + s.o) % 1;
        const px = w * s.x + Math.sin(life * Math.PI * 2 + i) * 9 * s.z;
        const py = h * (-0.08 + life * 1.16);
        const r = s.r * 1.45 * s.z;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * (0.6 + s.z) + i);
        ctx.strokeStyle = previewDark ? "#ffffff" : f.primary;
        ctx.globalAlpha = 0.45 + s.z * 0.5;
        ctx.lineWidth = 1.1;
        for (let k = 0; k < 3; k++) {
          ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
          ctx.rotate(Math.PI / 3);
        }
        ctx.restore();
      });
    } else if (f.style === "HEARTS_BUBBLES") {
      // 3D glossy iridescent bubbles & floating hearts
      seeds.slice(0, 11).forEach((s, i) => {
        const life = (t * 0.22 * s.s + s.o) % 1;
        const px = w * s.x + Math.sin(life * Math.PI * 2 + i) * 7 * s.z;
        const py = h * (1.05 - life * 1.15);
        const r = (3 + s.z * 4.5);
        const alpha = Math.sin(life * Math.PI);
        ctx.globalAlpha = alpha * 0.9;
        const grad = ctx.createRadialGradient(px - r * 0.3, py - r * 0.3, r * 0.1, px, py, r);
        grad.addColorStop(0, "#ffffff");
        grad.addColorStop(0.45, f.palette[s.c % f.palette.length] + "aa");
        grad.addColorStop(1, f.palette[s.c % f.palette.length] + "22");
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#ffffff88"; ctx.lineWidth = 0.8; ctx.stroke();
      });
    } else {
      // PETALS_FLOAT / LEAVES_DRIFT: 3D fluttering figure-8 petals
      seeds.slice(0, 14).forEach((s, i) => {
        const life = (t * 0.24 * s.s + s.o) % 1;
        const px = w * s.x + Math.sin(life * Math.PI * 3 + i) * 12 * s.z;
        const py = h * (-0.1 + life * 1.2);
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(Math.sin(t * 2 + i) * 0.9);
        ctx.scale(1, 0.55 + 0.45 * Math.cos(t * 3 + i));
        ctx.globalAlpha = 0.45 + s.z * 0.5;
        ctx.fillStyle = f.palette[s.c % f.palette.length];
        ctx.beginPath();
        ctx.moveTo(0, -s.r * 1.8 * s.z);
        ctx.quadraticCurveTo(s.r * 1.8 * s.z, 0, 0, s.r * 1.8 * s.z);
        ctx.quadraticCurveTo(-s.r * 1.8 * s.z, 0, 0, -s.r * 1.8 * s.z);
        ctx.fill();
        ctx.restore();
      });
    }
    ctx.globalAlpha = 1;
  });
  requestAnimationFrame(drawAll);
}

function unlockStudio(token, apiKey) {
  adminIdToken = token || "";
  adminApiKey = apiKey || "";
  if (token) {
    sessionStorage.setItem("tm_fest_id_token", token);
    localStorage.setItem("tm_fest_id_token", token);
    localStorage.setItem("tm_fest_login_at", String(Date.now()));
  }
  if (apiKey) {
    sessionStorage.setItem("tm_fest_api_key", apiKey);
    localStorage.setItem("tm_fest_api_key", apiKey);
  }
  document.getElementById("authGate").classList.add("hidden");
  document.getElementById("adminApp").classList.remove("hidden");
  setSyncStatus(token ? "Auto-Sync Connected" : "Local Preview Mode", !token);
}

function lockStudio(msg) {
  adminIdToken = "";
  sessionStorage.removeItem("tm_fest_id_token");
  sessionStorage.removeItem("tm_fest_api_key");
  localStorage.removeItem("tm_fest_id_token");
  localStorage.removeItem("tm_fest_api_key");
  localStorage.removeItem("tm_fest_login_at");
  document.getElementById("adminApp").classList.add("hidden");
  document.getElementById("authGate").classList.remove("hidden");
  document.getElementById("authErr").textContent = msg || "";
}

const isLocalhost = location.hostname === "localhost" || location.hostname === "127.0.0.1";
let auth = null;
let firebaseApiKey = "";

async function handleSignedInUser(user) {
  const email = (user.email || "").toLowerCase();
  if (!ADMIN_EMAILS.includes(email)) {
    await auth.signOut();
    lockStudio("Access denied: unauthorized Gmail account (" + email + ").");
    return;
  }
  const token = await user.getIdToken(true);
  unlockStudio(token, firebaseApiKey);
  await loadCloudSchedules();
}

async function initFirebaseAuth() {
  if (typeof firebase === "undefined") return;
  try {
    const res = await fetch("/__/firebase/init.json", { cache: "no-store" });
    if (!res.ok) {
      if (!isLocalhost) document.getElementById("authErr").textContent = "Firebase init config unavailable.";
      return;
    }
    const cfg = await res.json();
    firebaseApiKey = cfg.apiKey || "";
    if (!firebase.apps.length) firebase.initializeApp(cfg);
    auth = firebase.auth();
    auth.getRedirectResult().then(cred => {
      if (cred && cred.user) return handleSignedInUser(cred.user);
    }).catch(err => {
      if (!isLocalhost) document.getElementById("authErr").textContent = "Redirect sign-in failed: " + (err?.message || "unknown error");
    });
    auth.onAuthStateChanged(async (user) => {
      if (!user) {
        // Keep a fresh first-party handoff token alive even if Firebase Auth persistence is partitioned
        const handoffAge = Date.now() - Number(localStorage.getItem("tm_fest_login_at") || 0);
        if (adminIdToken && handoffAge < 55 * 60 * 1000) return;
        if (!isLocalhost) lockStudio("");
        return;
      }
      await handleSignedInUser(user);
    });
  } catch (err) {
    if (!isLocalhost) document.getElementById("authErr").textContent = "Failed to initialize Google Sign-In.";
  }
}

// Restore session handed off by /admin-login.html (avoids partitioned sessionStorage issues)
(function restoreHandoff() {
  try {
    const tok = localStorage.getItem("tm_fest_id_token") || "";
    const key = localStorage.getItem("tm_fest_api_key") || "";
    const at = Number(localStorage.getItem("tm_fest_login_at") || 0);
    if (tok && key && at && Date.now() - at < 55 * 60 * 1000) {
      unlockStudio(tok, key);
      loadCloudSchedules();
    } else if (tok) {
      localStorage.removeItem("tm_fest_id_token");
    }
  } catch (e) {}
})();

initFirebaseAuth();

function makeProvider() {
  const provider = new firebase.auth.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return provider;
}

document.getElementById("passwordLoginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const errEl = document.getElementById("authErr");
  const btn = document.getElementById("passwordLoginBtn");
  errEl.textContent = "";
  if (!auth) { errEl.textContent = "Firebase Auth SDK not ready yet. Please wait a second and retry."; return; }
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;
  btn.disabled = true; btn.textContent = "Signing in...";
  try {
    const cred = await auth.signInWithEmailAndPassword(email, password);
    await handleSignedInUser(cred.user);
  } catch (err) {
    const code = err?.code || "";
    if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
      errEl.textContent = "Invalid email or password. Set/reset your password first, then try again.";
    } else {
      errEl.textContent = err?.message || "Login failed.";
    }
  } finally {
    btn.disabled = false; btn.textContent = "Login with Gmail & Password";
  }
});

document.getElementById("googleSignInBtn").addEventListener("click", async () => {
  const errEl = document.getElementById("authErr");
  const btn = document.getElementById("googleSignInBtn");
  errEl.textContent = "";
  if (!auth) { errEl.textContent = "Firebase Auth SDK not ready yet. Please wait a second and retry."; return; }
  btn.disabled = true; btn.textContent = "Redirecting to Google Sign-In...";
  location.href = "/admin-login.html";
});

document.getElementById("redirectSignInBtn").addEventListener("click", async () => {
  const errEl = document.getElementById("authErr");
  const btn = document.getElementById("redirectSignInBtn");
  errEl.textContent = "";
  if (!auth) { errEl.textContent = "Firebase Auth SDK not ready yet. Please wait a second and retry."; return; }
  btn.disabled = true; btn.textContent = "Opening Google Popup...";
  try {
    await auth.signInWithPopup(makeProvider());
  } catch (err) {
    const code = err?.code || "";
    if (code === "auth/popup-closed-by-user" || code === "auth/popup-blocked") {
      errEl.textContent = "Popup was closed or blocked. Please use 'Continue with Google' (redirect) instead.";
    } else {
      errEl.textContent = err?.message || "Google sign-in failed.";
    }
  } finally {
    btn.disabled = false; btn.textContent = "Sign in with Popup (new window)";
  }
});

if (isLocalhost) {
  const lb = document.getElementById("localBypassBtn");
  lb.classList.remove("hidden");
  lb.onclick = () => unlockStudio("", "");
}

document.getElementById("logoutBtn").onclick = async () => {
  if (auth && auth.currentUser) await auth.signOut();
  lockStudio("Signed out.");
};
document.getElementById("themeBtn").onclick = () => {
  previewDark = !previewDark;
  document.body.classList.toggle("light-preview", !previewDark);
};
document.getElementById("searchBox").oninput = renderCatalog;
document.getElementById("copyBtn").onclick = async () => {
  await navigator.clipboard.writeText(JSON.stringify(buildPayload(), null, 2));
  setSyncStatus("JSON Copied!");
};
document.getElementById("autoAllBtn")?.addEventListener("click", () => {
  const nowTs = Date.now();
  schedules = FESTIVALS.map(f => {
    const win = get2027ActiveWindow(f);
    return {
      id: `${f.id}_${nowTs}`,
      festivalId: f.id,
      customBadgeText: f.badgeText,
      startMs: toStartMs(win.startDate),
      endMs: toEndMs(win.endDate),
      enabled: true,
    };
  });
  saveAndSync();
  renderCatalog();
  refreshStatusBadges();
  setSyncStatus(`All ${FESTIVALS.length} festivals enabled (3d before → 1d after) — 1 Firestore write!`);
});

function buildDefaultAutoSchedules() {
  const nowTs = Date.now();
  return FESTIVALS.map(f => {
    const win = get2027ActiveWindow(f);
    return {
      id: `${f.id}_${nowTs}`,
      festivalId: f.id,
      customBadgeText: f.badgeText,
      startMs: toStartMs(win.startDate),
      endMs: toEndMs(win.endDate),
      enabled: true,
    };
  });
}

if (adminIdToken && adminApiKey) { unlockStudio(adminIdToken, adminApiKey); loadCloudSchedules(); }
// Ensure every festival is pre-scheduled with 3d before -> 1d after and ticked ON by default
{
  const existingIds = new Set(schedules.map(s => s.festivalId));
  let added = false;
  for (const def of buildDefaultAutoSchedules()) {
    if (!existingIds.has(def.festivalId)) {
      schedules.push(def);
      added = true;
    }
  }
  if (added) localStorage.setItem("tm_admin_fest_schedules", JSON.stringify(schedules));
}
renderRegions();
renderCatalog();
document.getElementById("jsonOut").value = JSON.stringify(buildPayload(), null, 2);
document.getElementById("schedCount").textContent = schedules.filter(s => s.enabled).length;
requestAnimationFrame(drawAll);


// ===== Cloud Sync & Live Animation Status Badges =====
function getCloudEntry(id) {
  return (cloudSchedules || []).find(x => x.festivalId === id && x.enabled !== false) || null;
}

function computeLiveCloudState(nowMs) {
  const rotationSec = 120;
  const intervalMs = rotationSec * 1000;
  const live = (cloudSchedules || [])
    .filter(x => x.enabled !== false && Number(x.startMs) <= nowMs && nowMs <= Number(x.endMs))
    .sort((a, b) => Number(a.startMs) - Number(b.startMs));
  const currentId = live.length === 0 ? null
    : live.length === 1 ? live[0].festivalId
    : live[((Math.floor(nowMs / intervalMs) % live.length) + live.length) % live.length].festivalId;
  return { live, currentId };
}

function refreshStatusBadges() {
  const now = Date.now();
  const { live, currentId } = computeLiveCloudState(now);
  const liveIds = new Set(live.map(x => x.festivalId));

  document.querySelectorAll("[data-badges]").forEach(el => {
    const id = el.getAttribute("data-badges");
    const cloud = getCloudEntry(id);
    const local = getSchedule(id);
    const isLocalOn = !!(local && local.enabled);
    const parts = [];
    if (cloud && liveIds.has(id)) {
      parts.push(`<span class="status-badge live-now"><i class="pulse-dot"></i>LIVE IN APP NOW</span>`);
      parts.push(currentId === id
        ? `<span class="status-badge animating">▶ Live This Animation</span>`
        : `<span class="status-badge rotating">↻ Rotating in App</span>`);
    } else if (cloud) {
      parts.push(`<span class="status-badge synced">✓ Synced to App</span>`);
      parts.push(`<span class="status-badge scheduled-badge">Scheduled</span>`);
    } else if (isLocalOn) {
      parts.push(`<span class="status-badge pending">${localDirty ? "⟳ Syncing..." : "Pending Sync"}</span>`);
    } else {
      parts.push(`<span class="status-badge off">Off</span>`);
    }
    el.innerHTML = parts.join("");
  });

  const sum = document.getElementById("liveSummary");
  if (sum) {
    const anim = live.find(x => x.festivalId === currentId);
    const animPreset = anim ? getPreset(anim.festivalId) : null;
    sum.innerHTML = `
      <span class="summary-pill synced">✓ Synced to App: ${cloudSchedules.length}</span>
      <span class="summary-pill ${live.length ? "live-now" : "off"}"><i class="pulse-dot"></i>Live in App Now: ${live.length}</span>
      <span class="summary-pill animating">${animPreset ? `${animPreset.emoji} Live This Animation: ${animPreset.name}` : "No active animation"}</span>
      <span class="summary-pill off">Cloud updated: ${cloudDocUpdatedAt ? new Date(cloudDocUpdatedAt).toLocaleTimeString() : "not yet"}</span>`;
  }
}
setInterval(refreshStatusBadges, 5000);


// ===== CSP-safe delegated event listeners =====
document.getElementById("regionChips").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-region]");
  if (btn) setRegion(btn.getAttribute("data-region"));
});
document.getElementById("catalogGrid").addEventListener("click", (e) => {
  const tabBtn = e.target.closest(".g-tab[data-tab-idx]");
  if (!tabBtn) return;
  const pill = tabBtn.closest(".glassy-pill");
  const idx = Number(tabBtn.getAttribute("data-tab-idx"));
  if (pill && Number.isFinite(idx)) {
    pill.querySelectorAll(".g-tab").forEach(b => b.classList.toggle("active", b === tabBtn));
    pill.style.setProperty("--dome-x", `${(idx + 0.5) * 20}%`);
  }
});
document.getElementById("catalogGrid").addEventListener("change", (e) => {
  const t = e.target;
  const toggleId = t.getAttribute && t.getAttribute("data-toggle-id");
  if (toggleId) {
    toggleFestival(toggleId, t.checked);
    const lbl = t.parentElement && t.parentElement.querySelector(".toggle-txt");
    if (lbl) lbl.textContent = t.checked ? "Auto ON" : "Off";
    return;
  }
  const dateId = t.getAttribute && t.getAttribute("data-date-id");
  if (dateId) updateFestivalDate(dateId, t.getAttribute("data-date-field"), t.value);
});
