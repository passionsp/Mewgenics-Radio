// src/data/radioData.js

// 所有歌曲字段（id 必须与 intros/outros/songs 文件夹中的文件名关键词一致）
export const allSongs = [
  { id: '9th_life', title: '9th Life' },
  { id: 'ballad_of_d_claude', title: 'Ballad of D Claude' },
  { id: 'battle_of_the_fleabags', title: 'Battle of the Fleabags' },
  { id: 'black_pussy', title: 'Black Pussy' },
  { id: 'bravest_kat', title: 'Bravest Kat' },
  { id: 'cat_chase', title: 'Cat Chase' },
  { id: 'cat_race', title: 'Cat Race' },
  { id: 'catsanova', title: 'Catsanova' },
  { id: 'dirty_mittens', title: 'Dirty Mittens' },
  { id: 'kannibal_kitty', title: 'Kannibal Kitty' },
  { id: 'kat_fight', title: 'Kat Fight' },
  { id: 'kitschy_kitty', title: 'Kitschy Kitty' },
  { id: 'kitty_march', title: 'Kitty March' },
  { id: 'lost_kitty', title: 'Lost Kitty' },
  { id: 'mice_cream', title: 'Mice Cream' },
  { id: 'sad_cat_lady', title: 'Sad Cat Lady' },
  { id: 'still_digging', title: 'Still Digging' },
  { id: 'stray_cat', title: 'Stray Cat' },
  { id: 'tears_in_my_milkbowl', title: 'Tears in my Milkbowl' },
  { id: 'the_legend_of_the_claw', title: 'The Legend of the Claw' },
  { id: 'alone_in_the_dark', title: 'Alone in the Dark' },
  { id: 'angel_wings', title: 'Angel Wings' },
  { id: 'brush_your_teeth', title: 'Brush Your Teeth' },
  { id: 'calamine_smoothie', title: 'Calamine Smoothie' },
  { id: 'chaos', title: 'Chaos' },
  { id: 'chumbucket_kitty', title: 'Chumbucket Kitty' },
  { id: 'crystaline_dreams', title: 'Crystaline Dreams' },
  { id: 'down_with_the_devil', title: 'Down with the Devil' },
  { id: 'endless_misery', title: 'Endless Misery' },
  { id: 'fleas_and_parasites_v1', title: 'Fleas and Parasites v1' },
  { id: 'flush', title: 'Flush' },
  { id: 'future_meets_the_past', title: 'Future Meets the Past' },
  { id: 'get_in_the_cage', title: 'Get in the Cage' },
  { id: 'humanicide', title: 'Humanicide' },
  { id: 'lonesome_road', title: 'Lonesome Road' },
  { id: 'meow_meow_meow', title: 'Meow Meow Meow' },
  { id: 'mom_i_really_hate_you', title: 'Mom I Really Hate You' },
  { id: 'napping_all_day', title: 'Napping All Day' },
  { id: 'so_high', title: 'So High' },
  { id: 'sweet_delicious', title: 'Sweet Delicious' },
  { id: 'taser_paws', title: 'Taser Paws' },
  { id: 'them_kitty_bones', title: 'Them Kitty Bones' },
  { id: 'tuff', title: 'Tuff' },
  { id: 'were_dead', title: "We're Dead" },
  { id: 'you_know_who', title: 'You Know Who' },
  { id: 'peppy_country_ditty', title: 'Peppy Country Ditty' },
  { id: 'break_his_chains', title: 'Break His Chains' },
  { id: 'eatin_rats', title: 'Eatin Rats' },
  { id: 'feline_invader', title: 'Feline Invader' },
  { id: 'throbbing_king', title: 'Throbbing King' },
  { id: 'scrambled', title: 'Scrambled' },
  { id: 'final_boss', title: 'Final Boss' },
  { id: 'crazy_days', title: 'Crazy Days' },
  { id: 'bolt_of_lightning', title: 'Bolt of Lightning' },
  { id: 'crack_of_doom', title: 'Crack of Doom' },
]

// 状态机定义（与原始逻辑一致）
export const stateMachineDef = {
  begin: {
    next: ['call_letter', 'intro', 'song', 'song', 'song'],
  },
  song: {
    next: ['intro', 'outro', 'transitional', 'commercial_intro', 'dj_segment', 'call_letter', 'song', 'song'],
  },
  intro: {
    next: ['song'],
  },
  outro: {
    next: ['song'],
  },
  transitional: {
    next: ['intro', 'song', 'song'],
  },
  commercial_intro: {
    next: ['commercial'],
  },
  commercial: {
    next: ['intro', 'song', 'call_letter'],
  },
  dj_segment: {
    next: ['intro', 'song', 'call_letter'],
  },
  call_letter: {
    next: ['intro', 'song'],
  },
  songs_only: {
    next: ['songs_only'],
  },
  // 新增：用户手动选择播放时，如果文件夹未被标准状态覆盖，则使用此状态
  custom: {
    next: ['intro', 'song', 'song', 'song'],
  },
}