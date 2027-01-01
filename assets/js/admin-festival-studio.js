(() => {
const ownerSession=window.ToolsMayaOwnerSession;
if(window.parent===window||!ownerSession){location.replace("/Paresh101p?panel=festival");return;}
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
function readDraft() {
  try { const v=JSON.parse(localStorage.getItem("tm_admin_fest_schedules") || "[]"); return Array.isArray(v)?v:[]; }
  catch { return []; }
}
let schedules = readDraft();
let adminIdToken = "", adminApiKey = "";
let syncTimer = null, syncInFlight = false, revision = 0, cloudReady = false, readInFlight = null;
let cloudSchedules = [], cloudDocUpdatedAt = 0, cloudDocumentVersion = null;
let publishedSchedules = [], publishedUpdatedAt = 0, publishedRotationSec = 120, publishedRead = null;
let lastLocalEditAt = Number(localStorage.getItem("tm_admin_local_edit_at") || 0);
let localDirty = localStorage.getItem("tm_admin_pending_sync") === "1";
let sessionEpoch = 0, initialLoad=null;
let navigationEtag=null,navigationReady=false,navigationBusy=false,navigationPublishedAt=0,navigationRead=null;
let mediaDraft=null;
try {const raw=JSON.parse(localStorage.getItem("tm_admin_navigation_media")||"null");if(raw&&raw.version===1&&raw.characters&&raw.presets&&typeof raw.characters==="object"&&typeof raw.presets==="object")mediaDraft=raw;}catch{}
let navigationDraftRot=120, navPublishedSchedules=null, navPublishedRotationSec=120, navConfirmedAt=0;
let serverCalendarDraft=null,serverCalendarProjection=null;
let calendarMode="loading",calendarDetails=new Map(),calendarDisabled=[],calendarOverrides=[],calendarBaseRevision=null,calendarConflict=false,calendarLastRead=0,calendarRefreshTimer=null;
try{const saved=JSON.parse(localStorage.getItem("tm_admin_automatic_calendar")||"null");if(saved&&Array.isArray(saved.disabledFestivalIds)&&Array.isArray(saved.overrides)){calendarDisabled=saved.disabledFestivalIds;calendarOverrides=saved.overrides;calendarBaseRevision=typeof saved.baseRevision==="string"?saved.baseRevision:null;navigationDraftRot=saved.rotationIntervalSeconds||120;}}catch{}
function persistCalendar(){localStorage.setItem("tm_admin_automatic_calendar",JSON.stringify({disabledFestivalIds:calendarDisabled,overrides:calendarOverrides,rotationIntervalSeconds:navigationDraftRot,baseRevision:calendarBaseRevision}));}
function draftCalendar(now=Date.now()){return {version:2,updatedAtMs:now,rotationIntervalSeconds:navigationDraftRot,disabledFestivalIds:[...calendarDisabled],overrides:structuredClone(calendarOverrides),media:mediaDraft?{...structuredClone(mediaDraft),updatedAtMs:now}:null};}
function nextManual(id,now=Date.now()){return calendarOverrides.filter(s=>s.festivalId===id&&s.enabled!==false&&s.endMs>=now).sort((a,b)=>Number(b.startMs<=now)-Number(a.startMs<=now)||a.startMs-b.startMs||a.id.localeCompare(b.id))[0]||null;}
function rebuildCalendarDraft(){if(!calendarDetails.size)return;const now=Date.now(),disabled=new Set(calendarDisabled);schedules=FESTIVALS.map(f=>nextManual(f.id,now)||calendarDetails.get(f.id)?.automatic?.schedule||null).filter(Boolean).map(s=>({...s,enabled:!disabled.has(s.festivalId)}));for(const id of new Set(calendarOverrides.map(s=>s.festivalId)))if(!calendarDetails.has(id)){const x=nextManual(id,now);if(x)schedules.push({...x,enabled:!disabled.has(id)});}}
function scheduleCalendarRefresh(){clearTimeout(calendarRefreshTimer);if(!adminIdToken||!navigationReady)return;const now=Date.now();const nearest=schedules.reduce((n,s)=>s.endMs>=now?Math.min(n,s.endMs+1):n,Infinity);calendarRefreshTimer=setTimeout(()=>{if(document.visibilityState==="visible")loadNavigationConfig({force:true});},Math.max(1000,Math.min(6*3600000,nearest-now+1000)));}
function refreshOnFocus(){if(document.visibilityState==="visible"&&adminIdToken&&!navigationBusy&&Date.now()-calendarLastRead>=60000)loadNavigationConfig({force:true});}
function showCalendarConflict(){mediaEl("calendarConflict").classList.toggle("hidden",!calendarConflict);mediaEl("resolveConflictBtn").classList.toggle("hidden",!calendarConflict);mediaEl("keepCharacterDraftBtn").classList.toggle("hidden",!calendarConflict);mediaEl("calendarConflict").textContent="Published settings changed or an older draft has no trusted revision. Your local draft is retained. Copy it in Advanced if needed; keep character edits on the latest calendar or discard the draft explicitly.";}

const allowedRoles="walk walk2 walk3 run wave namaste point hair dance dancestep spin dupatta sit lotus sitfloor smilewalk fall1 fall2 idle jump".split(" ");
// Exact immutable baseline digests of the already-hosted Maya clips.
const existingMayaClips={"walk":{"url":"/assets/maya-3d/walk.webp","sha256":"f5a339971b90db15a30b63046f2fd620cd5a535746241606d338053626cf1bc1","mime":"image/webp","bytes":180810,"width":306,"height":190,"durationMs":3166,"facing":"right"},"walk2":{"url":"/assets/maya-3d/walk2.webp","sha256":"6e7fdeecb00a71aebcd539ce670337b0da59f20113f54142ecf90b000b1bcab9","mime":"image/webp","bytes":178206,"width":306,"height":190,"durationMs":3166,"facing":"front"},"walk3":{"url":"/assets/maya-3d/walk3.webp","sha256":"57cd4b6814d37c42d41b41acb92561eb990f25e2a8fb378deaaf0a971ccb37cd","mime":"image/webp","bytes":188120,"width":306,"height":190,"durationMs":3166,"facing":"front"},"run":{"url":"/assets/maya-3d/run.webp","sha256":"7f4b190652fd81cc88bbefe8633f7fd79645e32e1f76901323a49172d221ebf1","mime":"image/webp","bytes":196140,"width":306,"height":190,"durationMs":3166,"facing":"right"},"wave":{"url":"/assets/maya-3d/wave.webp","sha256":"b1d132bc44cc21eababbe5cd2a3da271388fe58e9f1b6eb4881608b1d1181aba","mime":"image/webp","bytes":220832,"width":306,"height":190,"durationMs":3166,"facing":"front"},"namaste":{"url":"/assets/maya-3d/namaste.webp","sha256":"03c19a2fa82013c8c2187a843b139c8674d33f2151a5a7cdbe6bd4f3d8a76806","mime":"image/webp","bytes":200408,"width":306,"height":190,"durationMs":3166,"facing":"front"},"point":{"url":"/assets/maya-3d/point.webp","sha256":"a069c5c9da35b099f1d2bd49337108f320e2a8461744f7e2ea44a88f8c22edef","mime":"image/webp","bytes":195994,"width":306,"height":190,"durationMs":3166,"facing":"front"},"hair":{"url":"/assets/maya-3d/hair.webp","sha256":"c22f5530b7836e85ebaa7c6bc0b50036558eb8122b0e5976d6993ca08ce2544c","mime":"image/webp","bytes":232260,"width":306,"height":190,"durationMs":3166,"facing":"front"},"dance":{"url":"/assets/maya-3d/dance.webp","sha256":"0133d631cd3fbdc8955674dd254f29eef38c646918967f304545e0d0f52faf6f","mime":"image/webp","bytes":231212,"width":306,"height":190,"durationMs":3166,"facing":"front"},"dancestep":{"url":"/assets/maya-3d/dancestep.webp","sha256":"0b52f23c825b0bf7d2047fc9f4c8e2735509228eac8403c4b12952ecfab631d6","mime":"image/webp","bytes":209486,"width":306,"height":190,"durationMs":3166,"facing":"front"},"spin":{"url":"/assets/maya-3d/spin.webp","sha256":"ec83d3d7cd27f7864ce6767eacc109ad04a7582b037a45657cae37f94327489c","mime":"image/webp","bytes":238240,"width":306,"height":190,"durationMs":3166,"facing":"front"},"dupatta":{"url":"/assets/maya-3d/dupatta.webp","sha256":"5254d9bd575f119a787bc3a09fabbe3e350fbd204297433c312aeaeabd278960","mime":"image/webp","bytes":277090,"width":306,"height":190,"durationMs":3166,"facing":"front"},"sit":{"url":"/assets/maya-3d/sit.webp","sha256":"6acd46c61c41eb2fc22e75c9cc9507e9cb29a65c8ff76f80184c629141f9bffe","mime":"image/webp","bytes":177122,"width":255,"height":158,"durationMs":3166,"facing":"front"},"lotus":{"url":"/assets/maya-3d/lotus.webp","sha256":"aed68bc192d96c02b6517e08261aeeff1af4426b8b225467bc5f413c1325a7b7","mime":"image/webp","bytes":183822,"width":255,"height":158,"durationMs":3166,"facing":"front"},"sitfloor":{"url":"/assets/maya-3d/sitfloor.webp","sha256":"e60af1fe25d3649cd3ff6f9c6844307fc8a0485fcc898b2898c3a8ef90304024","mime":"image/webp","bytes":209190,"width":255,"height":158,"durationMs":3166,"facing":"front"},"smilewalk":{"url":"/assets/maya-3d/smilewalk.webp","sha256":"554d76280ae9da5b66bd1b3fc484e8944baaf0190d19166131cbc6c831c4072a","mime":"image/webp","bytes":223672,"width":306,"height":190,"durationMs":3166,"facing":"front"},"fall1":{"url":"/assets/maya-3d/fall1.webp","sha256":"713e8b85f0d7eb4141aafe43aad65b2b351bd0e95e702caf0496a778d4363183","mime":"image/webp","bytes":358290,"width":306,"height":190,"durationMs":3166,"facing":"front"},"fall2":{"url":"/assets/maya-3d/fall2.webp","sha256":"97e5c1a690c507e408ef295e8a4f77f8abc6e3bd6fb62cb7687e56c4e8501896","mime":"image/webp","bytes":266078,"width":306,"height":190,"durationMs":3166,"facing":"front"},"jump":{"url":"/assets/maya-3d/jump.webp","sha256":"086574fb0fee325d0cff16fff9d11991fac5af94fbd6328486e06a311228df50","mime":"image/webp","bytes":367684,"width":131,"height":176,"durationMs":3999,"facing":"front"}};
const validMediaId=x=>typeof x==="string"&&/^[a-z0-9_-]{1,48}$/.test(x)&&!["__proto__","constructor","prototype"].includes(x);
const canonicalOrigin=location.origin==="https://toolsmaya.com";
const mediaUrl=x=>typeof x==="string"&&(/^\/assets\/maya-3d\/[a-z0-9_/-]+\.webp$/.test(x)||/^\/api\/navigation-media\/[a-z0-9_-]{1,48}\/[a-f0-9]{32}\/[a-z0-9_-]{1,48}\.webp$/.test(x));
const mediaEl=id=>document.getElementById(id);
const roleNames={walk:"Walk",walk2:"Walk (style 2)",walk3:"Walk (style 3)",run:"Run",wave:"Wave hello",namaste:"Namaste",point:"Point",hair:"Hair movement",dance:"Dance",dancestep:"Dance step",spin:"Spin",dupatta:"Dupatta movement",sit:"Sit",lotus:"Lotus pose",sitfloor:"Sit on floor",smilewalk:"Smile and walk",fall1:"Fall (style 1)",fall2:"Fall (style 2)",idle:"Idle",jump:"Jump"};
let selectedMedia="maya";
const completeCharacter=c=>!!c?.clips?.walk&&!!c?.clips?.wave;
const characterFor=id=>mediaDraft&&Object.hasOwn(mediaDraft.characters,id)?mediaDraft.characters[id]:null;
const displayedCharacter=id=>characterFor(id)||(id==="maya"?{label:"Maya (built-in)",clips:existingMayaClips}:null);
function mediaForDraft(){
  if(!mediaDraft)mediaDraft={version:1,updatedAtMs:Date.now(),defaultCharacter:"maya",characters:{},presets:{}};
  return mediaDraft;
}
function mediaMessage(message,warn=false){
  mediaEl("mediaMessage").textContent=message;
  mediaEl("mediaMessage").classList.toggle("warn",warn);
}
function repairDefault(){
  if(!mediaDraft)return;
  const ids=Object.keys(mediaDraft.characters);
  if(!ids.length){mediaDraft=null;return;}
  if(completeCharacter(characterFor(mediaDraft.defaultCharacter)))return;
  mediaDraft.defaultCharacter=completeCharacter(characterFor("maya"))?"maya":ids.find(id=>completeCharacter(characterFor(id)))||ids[0];
}
function validateMedia(m){
  if(m===null)return "";
  if(!m||m.version!==1||!m.characters||!m.presets||Array.isArray(m.characters)||Array.isArray(m.presets))return "Invalid character manifest.";
  const ids=Object.keys(m.characters),presets=Object.entries(m.presets);
  if(!ids.length||ids.length>8||!ids.includes(m.defaultCharacter))return "Choose a valid main character (maximum 8 characters).";
  for(const id of ids){
    const c=m.characters[id];
    if(!validMediaId(id)||!c||typeof c.label!=="string"||!c.label||c.label.length>60||!completeCharacter(c))return "Add Walk and Wave to "+(c?.label||id)+" before publishing, or delete that incomplete character.";
    const clips=Object.entries(c.clips);
    if(clips.length>20)return "Maximum 20 animations per character.";
    for(const [role,a] of clips){
      if(!allowedRoles.includes(role)||!a||!mediaUrl(a.url)||!/^([a-f0-9]{64})$/.test(a.sha256)||a.mime!=="image/webp"||!Number.isInteger(a.bytes)||a.bytes<1||a.bytes>2000000||!Number.isInteger(a.width)||a.width<64||a.width>1024||!Number.isInteger(a.height)||a.height<64||a.height>1024||!Number.isInteger(a.durationMs)||a.durationMs<250||a.durationMs>15000||!["right","left","front"].includes(a.facing))return "Invalid animation details for "+role+".";
    }
  }
  if(presets.length>128)return "Maximum 128 festival character settings.";
  for(const [festival,p] of presets){const c=m.characters[p?.characterId];if(!validMediaId(festival)||!c||!Array.isArray(p.actions)||new Set(p.actions).size!==p.actions.length||p.actions.some(a=>!Object.hasOwn(c.clips,a)||["fall1","fall2"].includes(a))||!["gentle","normal","festive"].includes(p.pace))return "Review festival character settings before publishing.";}
  return new TextEncoder().encode(JSON.stringify(m)).length>96*1024?"Character manifest is too large.":"";
}
function refreshMediaState(){
  const invalid=validateMedia(mediaDraft),busy=navigationBusy||!!navigationRead;
  const pill=mediaEl("mediaDraftState");
  pill.textContent=calendarConflict?"Draft saved · conflict":localDirty?(invalid?"Draft saved · incomplete":"Draft saved · not published"):calendarMode==="legacy"?"Ready to enable automatic calendar":"No unpublished changes";
  pill.classList.toggle("warn",localDirty||!!invalid);
  mediaEl("publishNavBtn").disabled=busy||!adminIdToken||!navigationReady||calendarConflict||!!invalid||calendarMode!=="automatic"||!localDirty;
  mediaEl("activateCalendarBtn").classList.toggle("hidden",calendarMode!=="legacy");
  mediaEl("activateCalendarBtn").disabled=busy||!adminIdToken||!navigationReady||!serverCalendarDraft;
  mediaEl("publishNavBtn").title=(calendarConflict?"Resolve the draft conflict first.":invalid)||(!navigationReady?"Reload published version first.":"Publish all festival and character draft changes");
  mediaEl("uploadClipBtn").disabled=busy||!adminIdToken||!navigationReady||calendarConflict;
  mediaEl("refreshNavBtn").disabled=busy||!adminIdToken;
  for(const id of ["importMayaBtn","newCharacterBtn","saveCharacterBtn","saveClipBtn","applyPresetBtn","removePresetBtn","defaultMediaBtn","deleteCharacterBtn","characterSelect"])mediaEl(id).disabled=busy||!adminIdToken||!navigationReady||calendarConflict;
  mediaEl("deleteCharacterBtn").disabled=busy||!adminIdToken||!navigationReady||calendarConflict||!characterFor(selectedMedia);
  mediaEl("defaultMediaBtn").disabled=busy||!adminIdToken||!navigationReady||calendarConflict||!completeCharacter(characterFor(selectedMedia));
  if(invalid&&localDirty&&!mediaEl("mediaMessage").textContent)mediaMessage(invalid,true);
}
function rememberMedia(){
  repairDefault();
  if(mediaDraft)mediaDraft.updatedAtMs=Date.now();
  localStorage.setItem("tm_admin_navigation_media",JSON.stringify(mediaDraft));
  saveAndAutoSync();refreshMediaUI();renderCatalog();
}
function showPreview(id,role){
  const a=displayedCharacter(id)?.clips?.[role],img=mediaEl("mediaPreview");
  if(a&&mediaUrl(a.url)){img.src=a.url;img.alt=(roleNames[role]||role)+" preview";mediaEl("mediaPreviewLabel").textContent=(roleNames[role]||role)+" · "+a.durationMs+" ms · "+a.facing;}
  else{img.removeAttribute("src");img.alt="No animation selected";mediaEl("mediaPreviewLabel").textContent="Choose an animation to preview.";}
}
function showPreset(){
  const p=mediaDraft?.presets?.[mediaEl("mediaFestival").value];
  mediaEl("mediaActions").value=p?.actions?.join(",")||"";
  mediaEl("mediaPace").value=p?.pace||"normal";
  mediaEl("mediaPresetStatus").textContent=p?"Current draft: "+(characterFor(p.characterId)?.label||p.characterId):"No custom character for this festival; main character is used.";
}
function selectMedia(id,{reset=true}={}){
  selectedMedia=id;
  const c=displayedCharacter(id);
  if(reset){mediaEl("mediaCharacter").value=id;mediaEl("mediaLabel").value=id==="maya"&&!characterFor(id)?"Maya":c?.label||"";mediaEl("mediaRole").value="walk";mediaEl("mediaDuration").value=c?.clips?.walk?.durationMs||3000;mediaEl("mediaFacing").value=c?.clips?.walk?.facing||"right";mediaEl("mediaFile").value="";showPreview(id,"walk");}
  refreshMediaUI();showPreset();
}
function editClip(id,role,replace=false){
  if(navigationBusy||navigationRead)return;
  if(id==="maya"&&!characterFor(id))importExistingMaya();
  if(id)selectMedia(id);
  const a=displayedCharacter(id)?.clips?.[role];
  mediaEl("mediaRole").value=role;
  mediaEl("mediaDuration").value=a?.durationMs||3000;
  mediaEl("mediaFacing").value=a?.facing||"front";
  showPreview(id,role);
  mediaMessage(replace?"Choose your new animated WebP and click Add or Replace Animation. Existing animation stays until the upload succeeds.":"Change animation length or facing direction, then click Save Animation Details.");
  (replace?mediaEl("mediaFile"):mediaEl("mediaDuration")).focus();
}
function refreshMediaUI(){
  const summary=mediaEl("mediaSummary"),preset=mediaEl("mediaFestival"),rows=mediaEl("mediaRole"),selector=mediaEl("characterSelect");
  if(!preset.options.length)for(const f of FESTIVALS){const o=document.createElement("option");o.value=f.id;o.textContent=f.name;preset.appendChild(o);}
  if(!rows.options.length)for(const role of allowedRoles){const o=document.createElement("option");o.value=role;o.textContent=roleNames[role]+" ("+role+")";rows.appendChild(o);}
  const options=["maya",...Object.keys(mediaDraft?.characters||{}).filter(id=>id!=="maya")];
  if(selectedMedia&&!options.includes(selectedMedia))options.push(selectedMedia);
  if(!selectedMedia)options.push("");
  selector.replaceChildren();
  for(const id of options){const o=document.createElement("option");o.value=id;o.textContent=characterFor(id)?.label||(id==="maya"?"Maya (built-in fallback)":id||"New character");selector.appendChild(o);}
  selector.value=selectedMedia;
  const c=displayedCharacter(selectedMedia),clips=c?.clips||{},count=Object.keys(clips).length;
  summary.textContent=(c?c.label+" ("+count+" clips)":"New character: add animations")+(characterFor(selectedMedia)?(mediaDraft.defaultCharacter===selectedMedia?" · Main character":" · Editable draft"):(selectedMedia==="maya"?" · Built-in fallback (not a custom publication)":""))+" · "+Object.keys(mediaDraft?.characters||{}).length+"/8 custom characters";
  mediaEl("mediaEditorTitle").textContent=selectedMedia==="maya"&&!characterFor("maya")?"Maya built-in look":c?"Edit "+c.label:"Create a new character";
  const checklist=mediaEl("mediaChecklist"),list=mediaEl("mediaClipList");checklist.replaceChildren();list.replaceChildren();
  for(const role of allowedRoles){
    const a=clips[role],required=role==="walk"||role==="wave",badge=document.createElement("span");
    badge.textContent=(a?"✓ ":"○ ")+roleNames[role]+(required?" *":"");if(a)badge.className="complete";checklist.appendChild(badge);
    const tile=document.createElement("article");tile.className="media-clip";tile.dataset.role=role;
    const heading=document.createElement("b");heading.textContent=roleNames[role]+(required?" (required)":"");tile.appendChild(heading);
    if(a&&mediaUrl(a.url)){const img=document.createElement("img");img.src=a.url;img.alt=roleNames[role];img.loading="lazy";img.width=160;img.height=100;tile.appendChild(img);}
    const meta=document.createElement("p");meta.className="sub";meta.textContent=a?a.durationMs+" ms · "+a.facing+" · "+(a.url.startsWith("/assets/")?"Built-in asset":"Uploaded"):"Not added";tile.appendChild(meta);
    const actions=document.createElement("div");actions.className="row";
    const button=(name,fn,disabled=false,danger=false)=>{const b=document.createElement("button");b.type="button";b.textContent=name;b.disabled=disabled||navigationBusy||!!navigationRead||!adminIdToken;if(danger)b.className="danger";b.onclick=fn;actions.appendChild(b);return b;};
    if(a){button("Preview",()=>showPreview(selectedMedia,role));button("Edit",()=>editClip(selectedMedia,role));button("Replace",()=>editClip(selectedMedia,role,true));const del=button("Delete",()=>deleteClip(selectedMedia,role),required,true);if(required)del.title="Walk and Wave are required. Replace this animation or delete the whole custom character.";}
    else button("Add",()=>editClip(selectedMedia,role,true));
    if(selectedMedia==="maya"&&characterFor("maya")&&existingMayaClips[role]&&JSON.stringify(a)!==JSON.stringify(existingMayaClips[role]))button("Restore Original",()=>restoreOriginal(role));
    tile.appendChild(actions);list.appendChild(tile);
  }
  refreshMediaState();
}
function canEditMedia(){if(navigationBusy||navigationRead||!adminIdToken||!navigationReady||calendarConflict){mediaMessage("Wait for the current operation to finish.",true);return false;}return true;}
function newCharacter(){
  if(!canEditMedia())return;
  selectMedia("");mediaEl("mediaCharacter").focus();mediaMessage("Enter a display name (we can create the ID), then add Walk, Wave and the other animations you want.");
}
function formCharacter(){
  let id=mediaEl("mediaCharacter").value.trim();const label=mediaEl("mediaLabel").value.trim();
  if(!id&&!selectedMedia&&label){
    const base=label.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)||"character";
    id=base;let n=2;while(id==="maya"||characterFor(id)||!validMediaId(id))id=base+"-"+n++;
    mediaEl("mediaCharacter").value=id;
  }
  if(!selectedMedia&&(id==="maya"||characterFor(id))){mediaMessage("That character already exists. Select it from the character list instead.",true);return null;}
  if(!validMediaId(id)||!label||label.length>60){mediaMessage("Enter a short character ID (letters, numbers, hyphens) and display name.",true);return null;}
  if(selectedMedia&&selectedMedia!==id&&characterFor(selectedMedia)){mediaMessage("Character IDs cannot be renamed. Choose Add New Character instead.",true);return null;}
  if(!characterFor(id)&&Object.keys(mediaDraft?.characters||{}).length>=8){mediaMessage("Maximum 8 custom characters.",true);return null;}
  return {id,label};
}
function editableCharacter(id,label){
  const draft=mediaForDraft();
  if(!Object.hasOwn(draft.characters,id))draft.characters[id]={label,clips:id==="maya"?structuredClone(existingMayaClips):{}};
  return draft.characters[id];
}
function saveCharacterName(){
  if(!canEditMedia())return;
  const f=formCharacter();if(!f)return;
  editableCharacter(f.id,f.label).label=f.label;selectedMedia=f.id;rememberMedia();mediaMessage("Character name saved to draft.");
}
function formClip(){
  const f=formCharacter(),role=mediaEl("mediaRole").value,durationMs=Number(mediaEl("mediaDuration").value),facing=mediaEl("mediaFacing").value;
  if(!f)return null;
  if(!allowedRoles.includes(role)||!Number.isInteger(durationMs)||durationMs<250||durationMs>15000||!["right","left","front"].includes(facing)){mediaMessage("Choose an animation, duration from 250–15000 ms, and facing direction.",true);return null;}
  return {...f,role,durationMs,facing};
}
function saveClipDetails(){
  if(!canEditMedia())return;
  const f=formClip();if(!f)return;
  if(!displayedCharacter(f.id)?.clips?.[f.role])return mediaMessage("Add a WebP animation first.",true);
  const c=editableCharacter(f.id,f.label);c.label=f.label;Object.assign(c.clips[f.role],{durationMs:f.durationMs,facing:f.facing});
  selectedMedia=f.id;rememberMedia();showPreview(f.id,f.role);mediaMessage("Animation details saved to draft.");
}
function deleteClip(id,role){
  if(!canEditMedia())return;
  if(["walk","wave"].includes(role))return mediaMessage("Walk and Wave are required. Replace them or delete the whole character.",true);
  if(!displayedCharacter(id)?.clips?.[role])return;
  if(!confirm("Delete "+roleNames[role]+" from this character draft? Any festival using it will have that action removed. Published content stays unchanged until you publish."))return;
  const c=editableCharacter(id,displayedCharacter(id).label==="Maya (built-in)"?"Maya":displayedCharacter(id).label);delete c.clips[role];
  for(const p of Object.values(mediaDraft.presets))if(p.characterId===id)p.actions=p.actions.filter(a=>a!==role);
  rememberMedia();showPreset();showPreview(id,"walk");mediaMessage("Animation removed from draft; published animation and stored file are unchanged.");
}
function restoreOriginal(role){
  if(!canEditMedia()||!characterFor("maya")||!existingMayaClips[role])return;
  if(!confirm("Restore Maya’s original "+roleNames[role]+" animation in this draft?"))return;
  characterFor("maya").clips[role]=structuredClone(existingMayaClips[role]);
  rememberMedia();showPreview("maya",role);mediaMessage("Maya’s original animation restored locally.");
}
function deleteCharacter(){
  if(!canEditMedia())return;
  const id=selectedMedia,c=characterFor(id);if(!c)return;
  if(!confirm("Delete "+c.label+" from the draft? Its festival selections will be cleared. The app uses another main character or built-in Maya after publishing."))return;
  delete mediaDraft.characters[id];
  for(const [f,p] of Object.entries(mediaDraft.presets))if(p.characterId===id)delete mediaDraft.presets[f];
  repairDefault();selectedMedia=mediaDraft?.defaultCharacter||"maya";rememberMedia();selectMedia(selectedMedia);
  mediaMessage("Character removed from draft. No stored animation files were deleted.");
}
async function loadNavigationConfig({force=false,discard=false}={}){
  if(!canonicalOrigin||!adminIdToken||navigationBusy||navigationReady&&!force)return;
  if(navigationRead)return navigationRead;
  const epoch=sessionEpoch;
  navigationRead=(async()=>{
    try{
      const token=await currentToken();if(epoch!==sessionEpoch||!token)return;
      const r=await fetch("/api/navigation-config",{method:"POST",headers:{Authorization:"Bearer "+token},cache:"no-store"});
      if(epoch!==sessionEpoch)return;
      if(!r.ok)throw Error("HTTP "+r.status);
      const data=await r.json(),tag=data.revision??"*",d=data.draft;
      if(epoch!==sessionEpoch)return;
      if(!["legacy","automatic"].includes(data.mode)||!d||d.version!==2||!Array.isArray(d.disabledFestivalIds)||!Array.isArray(d.overrides)||!validPayload(data.projection?.festival)||!Array.isArray(data.details)||data.details.length!==FESTIVALS.length||validateMedia(d.media)||!(tag==="*"||/^"[a-f0-9]{64}"$/.test(tag))||d.updatedAtMs<navigationPublishedAt)throw Error("Invalid or regressed publication");
      const details=new Map(data.details.map(x=>[x.id,x]));if(details.size!==FESTIVALS.length||FESTIVALS.some(f=>!details.has(f.id)))throw Error("Incomplete calendar");
      serverCalendarDraft=structuredClone(d);serverCalendarProjection=structuredClone(data.projection);calendarDetails=details;calendarMode=data.mode;navigationReady=true;calendarLastRead=Date.now();navigationPublishedAt=d.updatedAtMs;navigationEtag=tag==="*"?null:tag;
      const published=data.published;
      navPublishedSchedules=published?.festival?.schedules||publishedSchedules;navPublishedRotationSec=published?.festival?.rotationIntervalSeconds||publishedRotationSec;navConfirmedAt=published?.updatedAtMs||publishedUpdatedAt;
      if(discard||!localDirty){
        localDirty=false;localStorage.removeItem("tm_admin_pending_sync");calendarConflict=false;
        calendarDisabled=[...d.disabledFestivalIds];calendarOverrides=structuredClone(d.overrides);navigationDraftRot=d.rotationIntervalSeconds;mediaDraft=d.media||null;calendarBaseRevision=tag;
        localStorage.setItem("tm_admin_navigation_media",JSON.stringify(mediaDraft));persistCalendar();
        rebuildCalendarDraft();selectMedia(mediaDraft?.defaultCharacter||"maya");
      }else{
        // A dirty old-version draft has no trusted base; never silently adopt
        // a new revision. Same revision may safely update upcoming dates only.
        calendarConflict=calendarBaseRevision!==tag;
        if(calendarBaseRevision===null&&!calendarOverrides.length){calendarOverrides=buildPayload().schedules;calendarDisabled=schedules.filter(x=>x.enabled===false).map(x=>x.festivalId);persistCalendar();}
        if(!calendarConflict)rebuildCalendarDraft();
      }
      showCalendarConflict();renderCatalog();refreshDraftUI();
      mediaEl("calendarMode").textContent=data.mode==="automatic"?"Automatic calendar active":"Automatic calendar ready";
      mediaEl("navPublishStatus").textContent=data.mode==="automatic"?"Automatic dates advance without another publish. Devices update on their next cache check.":"Click Enable Automatic Calendar once. This keeps currently published characters and schedules; separate local character edits stay unpublished.";
      scheduleCalendarRefresh();
    }catch{navigationReady=false;mediaEl("navPublishStatus").textContent="Calendar unavailable. Your draft is retained; use Advanced reload when ready.";mediaEl("calendarMode").textContent="Calendar unavailable";}
  })().finally(()=>{navigationRead=null;refreshMediaUI();});
  return navigationRead;
}
async function publishNavigation(activate=false){
  if(navigationBusy||navigationRead||!canonicalOrigin||!adminIdToken||!navigationReady||(!activate&&calendarConflict))return mediaMessage("Publishing unavailable. Resolve draft conflict or reload in Advanced.",true);
  if(activate?calendarMode!=="legacy"||!serverCalendarDraft:calendarMode!=="automatic"||!localDirty)return;
  const saved=revision,epoch=sessionEpoch,previousRev=navigationEtag||"*";
  const draft=activate?{...structuredClone(serverCalendarDraft),updatedAtMs:Date.now()}:draftCalendar();
  const invalid=validateMedia(draft.media);if(invalid)return mediaMessage(invalid,true);
  if(activate&&!confirm("Enable the automatic calendar using the latest published characters and schedules? Your local character or schedule draft will stay unpublished."))return;
  navigationBusy=true;refreshMediaUI();
  try{
    const token=await currentToken();
    if(!token||epoch!==sessionEpoch)throw Error("Owner authorization required");
    const cas=activate?previousRev:calendarBaseRevision;
    const headers={Authorization:"Bearer "+token,"Content-Type":"application/json",...(cas==="*"?{"If-None-Match":"*"}:{"If-Match":cas})};
    const r=await fetch("/api/navigation-config",{method:"PUT",headers,body:JSON.stringify(draft)});
    const data=await r.json();
    if(epoch!==sessionEpoch)return;
    if(r.status===412||r.status===409){calendarConflict=localDirty;showCalendarConflict();throw Error("Published version changed; local draft retained.");}
    if(!r.ok||!data.accepted||typeof data.etag!=="string")throw Error(data.error||"Publish failed");
    navigationEtag=data.etag;navigationPublishedAt=data.updatedAtMs;calendarMode="automatic";
    if(activate){
      // Activation used server state, not local unsaved edits. Rebase only
      // when the known prior raw revision matched; older/conflicting drafts
      // remain blocked until explicit owner resolution.
      if(!localDirty||calendarBaseRevision===previousRev){calendarBaseRevision=data.etag;calendarConflict=false;}
      serverCalendarDraft={...draft,updatedAtMs:data.updatedAtMs};
      navPublishedSchedules=serverCalendarProjection?.festival?.schedules||navPublishedSchedules;
      navPublishedRotationSec=draft.rotationIntervalSeconds;
    }else{
      calendarBaseRevision=data.etag;calendarConflict=false;
      if(saved===revision){localDirty=false;localStorage.removeItem("tm_admin_pending_sync");}
      navPublishedSchedules=schedules.filter(s=>s.enabled);navPublishedRotationSec=navigationDraftRot;
    }
    navConfirmedAt=data.updatedAtMs;persistCalendar();if(!calendarConflict)rebuildCalendarDraft();
    mediaEl("calendarMode").textContent="Automatic calendar active";showCalendarConflict();
    setSyncStatus("Publication accepted. Devices refresh on their next cache check.",false);mediaMessage(activate?"Automatic calendar enabled. Local character drafts remain unpublished.":"Publication accepted. Devices refresh on their next cache check.");
    mediaEl("navPublishStatus").textContent="Automatic calendar active. Devices update on their next cache check.";
    refreshDraftUI();scheduleCalendarRefresh();
  }catch(e){navigationReady=false;mediaMessage("Publish not confirmed: "+String(e.message||"retry after reload").slice(0,160),true);setSyncStatus("Publish not confirmed; reload in Advanced.",true);}
  finally{navigationBusy=false;refreshMediaUI();}
}
async function keepCharacterDraft(){
  if(navigationBusy||navigationRead||!adminIdToken||!localDirty)return;
  if(!confirm("Keep your local character edits, and replace only local schedule edits with the latest published calendar? No app publication happens. Copy your draft in Advanced first if you need those schedule edits."))return;
  await loadNavigationConfig({force:true});
  if(!navigationReady||!serverCalendarDraft)return;
  calendarDisabled=[...serverCalendarDraft.disabledFestivalIds];calendarOverrides=structuredClone(serverCalendarDraft.overrides);navigationDraftRot=serverCalendarDraft.rotationIntervalSeconds;
  calendarBaseRevision=navigationEtag||"*";calendarConflict=false;persistCalendar();
  rebuildCalendarDraft();showCalendarConflict();refreshDraftUI();renderCatalog();refreshMediaUI();mediaMessage("Character draft retained on the latest calendar. Publish only when ready.");
}
async function discardDraft(){if(navigationBusy||navigationRead||!adminIdToken)return;if(!confirm("Discard your saved local draft and load the published calendar? This does not change the app."))return;await loadNavigationConfig({force:true,discard:true});}
async function uploadClip(){
  if(!canEditMedia()||!canonicalOrigin||!navigationReady)return mediaMessage("Upload unavailable; reload published version first.",true);
  const f=formClip(),file=mediaEl("mediaFile").files[0];
  if(!f)return;
  if(!file||file.size>2000000||file.size<30)return mediaMessage("Choose an animated WebP file under 2 MB.",true);
  const {id:char,label,role,durationMs,facing}=f,epoch=sessionEpoch;navigationBusy=true;refreshMediaUI();
  try{
    const bytes=await file.arrayBuffer();
    const sha=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),x=>x.toString(16).padStart(2,"0")).join("");
    const url="/api/navigation-media/"+char+"/"+sha.slice(0,32)+"/"+role+".webp";
    const token=await currentToken();if(!token||epoch!==sessionEpoch)throw Error("Owner authorization required");
    const r=await fetch(url,{method:"PUT",headers:{Authorization:"Bearer "+token,"Content-Type":"image/webp"},body:bytes});
    const x=await r.json();
    if(epoch!==sessionEpoch)return;
    if(!r.ok||x.url!==url||x.sha256!==sha||x.bytes!==bytes.byteLength||x.mime!=="image/webp"||!Number.isInteger(x.width)||x.width<64||x.width>1024||!Number.isInteger(x.height)||x.height<64||x.height>1024)throw Error(x.error||"Upload not confirmed");
    const c=editableCharacter(char,label);c.label=label;
    c.clips[role]={url,sha256:sha,mime:x.mime,bytes:x.bytes,width:x.width,height:x.height,durationMs,facing};
    selectedMedia=char;rememberMedia();mediaEl("mediaFile").value="";showPreview(char,role);
    mediaMessage("Animation saved to draft. Publish when ready.");
  }catch(e){mediaMessage("Upload not confirmed: "+String(e.message||"unknown error").slice(0,160),true);}
  finally{navigationBusy=false;refreshMediaUI();}
}
function applyMediaPreset(){
  if(!canEditMedia())return;
  const characterId=selectedMedia,festival=mediaEl("mediaFestival").value,c=characterFor(characterId);
  const actions=mediaEl("mediaActions").value.split(",").map(x=>x.trim()).filter(Boolean),pace=mediaEl("mediaPace").value;
  if(!completeCharacter(c)||!validMediaId(festival)||actions.some(a=>!allowedRoles.includes(a)||["fall1","fall2"].includes(a)||!Object.hasOwn(c.clips,a))||new Set(actions).size!==actions.length||!["normal","gentle","festive"].includes(pace))return mediaMessage("Select a saved character with Walk and Wave and enter its available animation IDs (no fall actions).",true);
  if(!Object.hasOwn(mediaDraft.presets,festival)&&Object.keys(mediaDraft.presets).length>=128)return mediaMessage("Maximum 128 festival character settings.",true);
  mediaDraft.presets[festival]={characterId,actions,pace};rememberMedia();showPreset();mediaMessage("Festival character saved to draft.");
}
function importExistingMaya(){
  if(!canEditMedia())return;
  if(!characterFor("maya")&&Object.keys(mediaDraft?.characters||{}).length>=8)return mediaMessage("Maximum 8 custom characters.",true);
  if(!characterFor("maya")){editableCharacter("maya","Maya");selectedMedia="maya";rememberMedia();}
  selectMedia("maya");
  mediaMessage("Maya's existing animations are ready to edit. Choose Replace to change a look, or Edit for timing and direction.");
}
function setDefaultMedia(){
  if(!canEditMedia()||!completeCharacter(characterFor(selectedMedia)))return mediaMessage("Main character needs Walk and Wave.",true);
  mediaDraft.defaultCharacter=selectedMedia;rememberMedia();mediaMessage("Main character saved to draft.");
}
function previewMedia(festivalId){
  const m=mediaDraft,choice=m?.presets?.[festivalId]?.characterId||m?.defaultCharacter;
  const url=m?.characters?.[choice]?.clips?.walk?.url;
  return mediaUrl(url)?url:"/assets/maya-3d/walk.webp";
}

const IST_OFFSET_MS=19800000;
function validDate(d) {
  if(typeof d!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(d))return false;
  const ms=Date.parse(d+"T00:00:00Z");
  return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===d;
}
function toStartMs(d) { return validDate(d)?Date.parse(d+"T00:00:00Z")-IST_OFFSET_MS:NaN; }
function toEndMs(d) { return toStartMs(d)+86400000-1; }
function isoDate(ms) { return Number.isSafeInteger(ms)?new Date(ms+IST_OFFSET_MS).toISOString().slice(0,10):""; }
function getPreset(id) { return FESTIVALS.find(f => f.id === id) || FESTIVALS[0]; }
function getSchedule(id) { return schedules.find(s => s.festivalId === id) || null; }

function fmtShort(dStr) {
  const [y, m, d] = dStr.split("-").map(Number);
  return `${String(d).padStart(2, "0")} ${MONTHS[m - 1]} ${y}`;
}

function daysUntilNext(f){
  const row=getSchedule(f.id),now=Date.now();
  if(!row)return Infinity;
  if(row.startMs<=now&&row.endMs>=now)return -1;
  return Math.max(0,Math.ceil((row.startMs-now)/86400000));
}
function calendarDateLabel(f){
  const d=calendarDetails.get(f.id),a=d?.automatic;
  if(!d)return "Checking audited dates…";
  if(!a)return "Date not confirmed / awaiting calendar update";
  const kind=a.status==="E"?"Theme window":a.status==="M"?"Predicted · moon sighting":a.status.includes("/TBA")?"Published date · future programme TBA":a.status==="C"?"Traditional date · regional variation":a.status.includes("R")?"Calculated / rule-based":"Confirmed date";
  return kind+": "+fmtShort(a.eventStart)+(a.eventEnd===a.eventStart?"":" – "+fmtShort(a.eventEnd));
}
function buildPayload(updatedAtMs = lastLocalEditAt || cloudDocUpdatedAt || Date.now()) {
  return {
    version: 1, rotationIntervalSeconds: navigationDraftRot || publishedRotationSec, updatedAtMs,
    schedules: schedules.filter(s => s.enabled).map(s => {
      const p = getPreset(s.festivalId);
      const entry={id:s.id,festivalId:s.festivalId,customBadgeText:s.customBadgeText||p.badgeText,
        startMs:s.startMs,endMs:s.endMs,enabled:true,name:s.name||p.name,
        effectStyle:s.effectStyle||p.style,primaryColor:s.primaryColor||p.primary,palette:s.palette||p.palette,
        startDate:isoDate(s.startMs),endDate:isoDate(s.endMs)};
      for(const key of ["emoji","showMascot","badgeText"]) if(s[key]!==undefined)entry[key]=s[key];
      return entry;
    })
  };
}
function validPayload(p) {
  if(!p||p.version!==1||!Number.isSafeInteger(p.updatedAtMs)||p.updatedAtMs<=0||
     !Number.isSafeInteger(p.rotationIntervalSeconds)||p.rotationIntervalSeconds<1||p.rotationIntervalSeconds>86400||
     !Array.isArray(p.schedules)||p.schedules.length>500)return false;
  const ids=new Set();
  return p.schedules.every(s=>{if(!s||typeof s.id!=="string"||!/^[a-zA-Z0-9_-]{1,128}$/.test(s.id)||ids.has(s.id)||
      typeof s.festivalId!=="string"||!/^[a-zA-Z0-9_-]{1,128}$/.test(s.festivalId)||
      !Number.isSafeInteger(s.startMs)||!Number.isSafeInteger(s.endMs)||s.startMs<0||s.endMs<s.startMs||s.endMs>253402282799999)return false;
    ids.add(s.id);return true;});
}
function setSyncStatus(text, isWarn) {
  const el = document.getElementById("syncPill");
  el.textContent = text;
  el.className = "sync-pill" + (isWarn ? " warn" : "");
}
function refreshDraftUI() {
  document.getElementById("jsonOut").value=JSON.stringify(draftCalendar(),null,2);
  document.getElementById("schedCount").textContent=schedules.filter(x=>x.enabled).length;
  refreshStatusBadges();refreshMediaState();
}
async function loadPublishedSchedules() {
  if(publishedRead)return publishedRead;
  publishedRead=(async()=>{
    try {
      const res=await fetch("/assets/festival-nav.json",{cache:"no-cache"});
      if(!res.ok)throw Error("HTTP "+res.status);
      const parsed=await res.json();
      if(!validPayload(parsed)||parsed.updatedAtMs<publishedUpdatedAt)throw Error("Invalid/regressed snapshot");
      publishedUpdatedAt=parsed.updatedAtMs;publishedRotationSec=parsed.rotationIntervalSeconds;
      publishedSchedules=parsed.schedules.map(s=>({...s,enabled:s.enabled!==false}));

      document.getElementById("publishedStatus").textContent="CDN published: "+new Date(publishedUpdatedAt).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})+" IST";
      refreshStatusBadges();
      if(!localDirty&&cloudReady)setSyncStatus(publishedUpdatedAt>=cloudDocUpdatedAt?"Published configuration available; app refresh may be delayed":"Saved to Firebase; awaiting CDN publication",publishedUpdatedAt<cloudDocUpdatedAt);
    }catch {document.getElementById("publishedStatus").textContent="CDN unavailable; last known publication retained."; }
  })().finally(()=>{publishedRead=null;});
  return publishedRead;
}
// Public CDN and dynamic config only on normal admin entry. Firestore is
// accessed exclusively through the explicit legacy controls.
async function initializeDraft() {
  if(!initialLoad)initialLoad=(async()=>{await loadPublishedSchedules();await loadNavigationConfig();})();
  return initialLoad;
}
function cloudUrl() {
  return new URL("https://firestore.googleapis.com/v1/projects/"+FIREBASE_PROJECT_ID+"/databases/(default)/documents/app_config/festival_nav");
}
async function currentToken() { return ownerSession.getIdToken(); }
async function loadCloudSchedules({force=false}={}) {
  if(!adminIdToken||!adminApiKey||cloudReady&&!force)return;
  if(readInFlight)return readInFlight;
  const epoch=sessionEpoch;
  readInFlight=(async()=>{
    try {
      const token=await currentToken();
      if(epoch!==sessionEpoch||!token)return;
      const res=await fetch(cloudUrl(),{headers:{Authorization:"Bearer "+token}});
      if(epoch!==sessionEpoch)return;
      if(res.status===401||res.status===403){lockStudio("Session expired or unauthorized.");return;}
      if(!res.ok&&res.status!==404)throw Error("HTTP "+res.status);
      const doc=res.ok?await res.json():null;
      const parsed=doc?JSON.parse(doc.fields?.payloadJson?.stringValue):{version:1,rotationIntervalSeconds:120,updatedAtMs:Date.now(),schedules:[]};
      if(!validPayload(parsed)||doc&&!doc.updateTime)throw Error("Invalid cloud configuration");
      cloudDocumentVersion=doc?.updateTime||null;
      cloudDocUpdatedAt=doc?parsed.updatedAtMs:0;
      cloudSchedules=parsed.schedules.map(x=>({...x,enabled:x.enabled!==false}));
      cloudReady=true;
      if(localDirty||navigationPublishedAt||calendarDetails.size){
        setSyncStatus("Local draft retained. Review before publishing or saving legacy config.",true);
      }else{
        schedules=cloudSchedules.map(x=>({...x}));
        localStorage.setItem("tm_admin_fest_schedules",JSON.stringify(schedules));
        setSyncStatus("Firebase loaded; checking published configuration.",true);
      }
      renderCatalog();refreshDraftUI();
    }catch {
      if(epoch===sessionEpoch){cloudReady=false;setSyncStatus("Firebase unavailable. Local draft retained; reload cloud before saving.",true);}
    }
  })().finally(()=>{readInFlight=null;});
  return readInFlight;
}
function saveAndAutoSync() {
  lastLocalEditAt=Math.max(Date.now(),lastLocalEditAt+1,cloudDocUpdatedAt+1);
  if(!localDirty&&calendarDetails.size)calendarBaseRevision=navigationEtag||"*";
  ++revision;localDirty=true;persistCalendar();
  localStorage.setItem("tm_admin_local_edit_at",String(lastLocalEditAt));
  localStorage.setItem("tm_admin_pending_sync","1");
  localStorage.setItem("tm_admin_fest_schedules",JSON.stringify(schedules));
  refreshDraftUI();
  clearTimeout(syncTimer);
  if(!adminIdToken){setSyncStatus("Saved as local draft. Sign in to publish.",true);return;}
  setSyncStatus("Draft saved locally. Publish explicitly when ready.",true);
}
async function flushDraft() {
  if(syncInFlight||!cloudReady||!adminIdToken)return;
  const epoch=sessionEpoch, savedRevision=revision, payload=buildPayload(Math.max(Date.now(),cloudDocUpdatedAt+1));
  const text=JSON.stringify(payload);
  if(!validPayload(payload)||new TextEncoder().encode(text).length>100000){setSyncStatus("Invalid or too large schedule. No write.",true);return;}
  syncInFlight=true;
  let committed=false;
  try {
    const token=await currentToken();
    if(epoch!==sessionEpoch||!token)return;
    const url=cloudUrl();
    if(cloudDocumentVersion)url.searchParams.set("currentDocument.updateTime",cloudDocumentVersion);
    else url.searchParams.set("currentDocument.exists","false");
    const res=await fetch(url,{method:"PATCH",headers:{"Content-Type":"application/json",Authorization:"Bearer "+token},
      body:JSON.stringify({fields:{payloadJson:{stringValue:text},updatedAtMs:{integerValue:String(payload.updatedAtMs)}}})});
    if(epoch!==sessionEpoch)return;
    if(res.status===401||res.status===403){lockStudio("Session expired. Sign in again.");return;}
    if(res.status===409||res.status===412){cloudReady=false;setSyncStatus("Cloud changed elsewhere. Reload cloud and review retained draft.",true);return;}
    if(!res.ok)throw Error("HTTP "+res.status);
    const result=await res.json();
    if(epoch!==sessionEpoch)return;
    if(!result.updateTime)throw Error("Missing write confirmation");
    cloudDocumentVersion=result.updateTime;cloudDocUpdatedAt=payload.updatedAtMs;
    cloudSchedules=payload.schedules.map(x=>({...x}));
    committed=true;
    if(savedRevision===revision){
      setSyncStatus("Legacy Firebase configuration saved; static CDN awaits a normal release.",true);
    }
    refreshStatusBadges();
  }catch {
    if(epoch===sessionEpoch){cloudReady=false;setSyncStatus("Save unconfirmed. Draft retained; reload cloud before retry.",true);}
  }finally {
    syncInFlight=false;
    if(epoch===sessionEpoch&&committed&&savedRevision!==revision)setSyncStatus("Legacy save finished; newer edits retained locally.",true);
  }
}
function saveManualDates(id,start,end){
  if(!canEditMedia())return;
  const p=getPreset(id),startMs=toStartMs(start),endMs=toEndMs(end);
  if(!validDate(start)||!validDate(end)||startMs>endMs||endMs<Date.now()){setSyncStatus("Choose valid current or future start and end dates.",true);return;}
  const old=nextManual(id),base=old||getSchedule(id)||{};
  const entry={...base,id:old?.id||id+"_manual_"+Date.now(),festivalId:id,startMs,endMs,startDate:start,endDate:end,enabled:true,customBadgeText:base.customBadgeText||p.badgeText,name:base.name||p.name,effectStyle:base.effectStyle||p.style,primaryColor:base.primaryColor||p.primary,palette:base.palette||p.palette,emoji:base.emoji||p.emoji};
  if(!old&&calendarOverrides.length>=128){setSyncStatus("Manual schedule limit reached; clear unused overrides first.",true);return;}
  calendarOverrides=calendarOverrides.filter(x=>x.festivalId!==id);calendarOverrides.push(entry);
  rebuildCalendarDraft();saveAndAutoSync();renderCatalog();
}
function resetManualDates(id){if(!canEditMedia())return;calendarOverrides=calendarOverrides.filter(x=>x.festivalId!==id);rebuildCalendarDraft();saveAndAutoSync();renderCatalog();}
window.toggleFestival = (id, checked) => {
  if(!canEditMedia())return;
  const next=new Set(calendarDisabled);if(checked)next.delete(id);else next.add(id);calendarDisabled=[...next];
  rebuildCalendarDraft();saveAndAutoSync();renderCatalog();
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
    const startVal=s?isoDate(s.startMs):"",endVal=s?isoDate(s.endMs):"";
    const isOn=!calendarDisabled.includes(f.id),manual=!!nextManual(f.id),canEdit=navigationReady&&!calendarConflict;
    const isLive=!!(s&&isOn&&now>=s.startMs&&now<=s.endMs);
    const dLeft = daysUntilNext(f);
    const countdown = !Number.isFinite(dLeft)?"Waiting for date":dLeft < 0 ? "Happening now" : dLeft === 0 ? "Today" : `In ${dLeft} day${dLeft === 1 ? "" : "s"}`;
    const cls = isLive ? "fest-card live" : (isOn ? "fest-card scheduled" : "fest-card");
    const tag = `<div class="card-badges" data-badges="${f.id}"></div>`;
    return `<div class="${cls}">
      <div class="card-head">
        <div>
          <div class="card-title">${f.emoji} ${f.name}</div>
          <div class="sub">${f.region} • ${f.style.replace("_", " ")}</div>
          <div class="date-2027">${calendarDateLabel(f)}</div><div class="sub">${manual?"Manual display dates":isOn?countdown:"Off"}</div>
        </div>
        ${tag}
      </div>
      <div class="glassy-wrap" style="--fest-c1:${f.primary};--fest-c2:${(f.palette && f.palette[1]) || f.primary};">
        <div class="mascot-walker" data-id="${f.id}">
          <span class="mascot-prop">${f.emoji || "✨"}</span>
          <span class="mascot-zzz">Z</span>
          <span class="mascot-zzz z2">z</span>
          <img src="${previewMedia(f.id)}" alt="Maya 3D" loading="lazy" />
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
        <input type="date" value="${startVal}" data-date-id="${f.id}" data-date-field="startMs" ${canEdit?"":"disabled"} />
        <span class="sub">to</span>
        <input type="date" value="${endVal}" data-date-id="${f.id}" data-date-field="endMs" ${canEdit?"":"disabled"} />
      </div>
      <div class="row"><button type="button" data-save-dates="${f.id}" ${canEdit?"":"disabled"}>Save Dates</button>${manual?`<button type="button" data-reset-dates="${f.id}" ${canEdit?"":"disabled"}>Use Auto Dates</button>`:""}</div>
      <div class="card-foot">
        <div class="dots">${f.palette.map(c => `<span class="dot-c" style="background:${c}"></span>`).join("")}</div>
        <label class="toggle-lbl"><input type="checkbox" ${isOn ? "checked" : ""} data-toggle-id="${f.id}" ${canEdit?"":"disabled"} /> <span class="toggle-txt">${isOn ? "ON" : "Off"}</span></label>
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

function unlockStudio(token,apiKey) {
  adminIdToken=token||"";adminApiKey=apiKey||"";
  document.getElementById("authGate").classList.add("hidden");
  document.getElementById("adminApp").classList.remove("hidden");
  setSyncStatus("Owner verified. Edits stay local until published.",false);refreshMediaUI();
}
function lockStudio(msg) {
  ++sessionEpoch;cloudReady=false;navigationReady=false;initialLoad=null;clearTimeout(syncTimer);clearTimeout(calendarRefreshTimer);
  adminIdToken="";adminApiKey="";
  document.getElementById("adminApp").classList.add("hidden");
  document.getElementById("authGate").classList.remove("hidden");
  document.getElementById("authErr").textContent=msg||"Owner login required.";
}
let ownerAuthorized=false;
const unsubscribeOwner=ownerSession.subscribe(async state=>{
  if(!state.authorized){if(ownerAuthorized){ownerAuthorized=false;lockStudio("Owner session ended.");}return;}
  if(ownerAuthorized)return;ownerAuthorized=true;
  try{const token=await ownerSession.getIdToken();const cfg=ownerSession.getConfig();if(!ownerAuthorized||!cfg||cfg.projectId!==FIREBASE_PROJECT_ID)throw Error("Owner verification failed");
    unlockStudio(token,cfg.apiKey);await initializeDraft();
  }catch{ownerAuthorized=false;lockStudio("Owner verification failed.");}
});
window.addEventListener("pagehide",()=>{unsubscribeOwner();clearTimeout(syncTimer);clearTimeout(calendarRefreshTimer);},{once:true});

document.getElementById("themeBtn").onclick = () => {
  previewDark = !previewDark;
  document.body.classList.toggle("light-preview", !previewDark);
};
document.getElementById("searchBox").oninput = renderCatalog;
document.getElementById("copyBtn").onclick = async () => {
  await navigator.clipboard.writeText(JSON.stringify(draftCalendar(), null, 2));
  setSyncStatus("JSON Copied!");
};
document.getElementById("retryDraftBtn").onclick=()=>{if(cloudReady)flushDraft();else setSyncStatus("Reload cloud first, then review and save legacy config.",true);};
document.getElementById("publishNavBtn").onclick=()=>publishNavigation(false);
mediaEl("activateCalendarBtn").onclick=()=>publishNavigation(true);
mediaEl("keepCharacterDraftBtn").onclick=keepCharacterDraft;
document.getElementById("uploadClipBtn").onclick=uploadClip;
document.getElementById("applyPresetBtn").onclick=applyMediaPreset;
document.getElementById("defaultMediaBtn").onclick=setDefaultMedia;
document.getElementById("importMayaBtn").onclick=importExistingMaya;
document.getElementById("removePresetBtn").onclick=()=>{if(canEditMedia()&&mediaDraft){delete mediaDraft.presets[mediaEl("mediaFestival").value];rememberMedia();showPreset();mediaMessage("Festival character cleared in draft.");}};
mediaEl("newCharacterBtn").onclick=newCharacter;
mediaEl("characterSelect").onchange=e=>selectMedia(e.target.value);
mediaEl("saveCharacterBtn").onclick=saveCharacterName;
mediaEl("saveClipBtn").onclick=saveClipDetails;
mediaEl("deleteCharacterBtn").onclick=deleteCharacter;
mediaEl("mediaFestival").onchange=showPreset;
mediaEl("mediaRole").onchange=e=>{const a=displayedCharacter(selectedMedia)?.clips?.[e.target.value];if(a){mediaEl("mediaDuration").value=a.durationMs;mediaEl("mediaFacing").value=a.facing;}showPreview(selectedMedia,e.target.value);};
document.getElementById("refreshNavBtn").onclick=()=>loadNavigationConfig({force:true});
mediaEl("discardDraftBtn").onclick=discardDraft;mediaEl("resolveConflictBtn").onclick=discardDraft;
document.addEventListener("visibilitychange",refreshOnFocus);window.addEventListener("focus",refreshOnFocus);
selectMedia(mediaDraft?.defaultCharacter||"maya");
document.getElementById("reloadCloudBtn").onclick=()=>{if(!syncInFlight)loadCloudSchedules({force:true});};
document.getElementById("refreshPublishedBtn").onclick=loadPublishedSchedules;
renderRegions();
renderCatalog();
document.getElementById("jsonOut").value = JSON.stringify(draftCalendar(), null, 2);
document.getElementById("schedCount").textContent = schedules.filter(s => s.enabled).length;
requestAnimationFrame(drawAll);


// ===== Cloud Sync & Live Animation Status Badges =====
function activePublishedSchedules(){return navPublishedSchedules||publishedSchedules;}
function getCloudEntry(id) {
  return activePublishedSchedules().find(x => x.festivalId === id && x.enabled !== false) || null;
}

function computeLiveCloudState(nowMs) {
  const rotationSec = navPublishedSchedules?navPublishedRotationSec:publishedRotationSec;
  const intervalMs = rotationSec * 1000;
  const live = activePublishedSchedules()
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
    const isLocalOn = !calendarDisabled.includes(id);
    const parts = [];
    if (cloud && liveIds.has(id)) {
      parts.push(`<span class="status-badge live-now"><i class="pulse-dot"></i>PUBLISHED ACTIVE WINDOW</span>`);
      parts.push(currentId === id
        ? `<span class="status-badge animating">▶ Rotation Preview</span>`
        : `<span class="status-badge rotating">↻ Published Rotation</span>`);
    } else if (cloud) {
      parts.push(`<span class="status-badge synced">✓ Published to CDN</span>`);
      parts.push(`<span class="status-badge scheduled-badge">Scheduled</span>`);
    } else if (isLocalOn) {
      parts.push(`<span class="status-badge pending">${!local?"Waiting for date":localDirty?"Draft · not published":"Ready to publish"}</span>`);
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
      <span class="summary-pill synced">✓ Published to CDN: ${activePublishedSchedules().length}</span>
      <span class="summary-pill ${live.length ? "live-now" : "off"}"><i class="pulse-dot"></i>Published Active: ${live.length}</span>
      <span class="summary-pill animating">${animPreset ? `${animPreset.emoji} Rotation Preview: ${animPreset.name}` : "No active animation"}</span>
      <span class="summary-pill off">${navPublishedSchedules?"Dynamic config":"Legacy CDN"} updated: ${(navConfirmedAt||publishedUpdatedAt) ? new Date(navConfirmedAt||publishedUpdatedAt).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"}) : "not yet"}</span>`;
  }
}
setInterval(refreshStatusBadges, 5000);


// ===== CSP-safe delegated event listeners =====
document.getElementById("regionChips").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-region]");
  if (btn) setRegion(btn.getAttribute("data-region"));
});
document.getElementById("catalogGrid").addEventListener("click", (e) => {
  const save=e.target.closest("[data-save-dates]"),reset=e.target.closest("[data-reset-dates]");
  if(save){const card=save.closest(".fest-card");saveManualDates(save.dataset.saveDates,card.querySelector('[data-date-field="startMs"]').value,card.querySelector('[data-date-field="endMs"]').value);return;}
  if(reset){resetManualDates(reset.dataset.resetDates);return;}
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
    if (lbl) lbl.textContent = t.checked ? "ON" : "Off";
    return;
  }

});

})();
