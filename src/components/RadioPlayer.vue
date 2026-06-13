<template>
  <div class="radio-player">
    <h1>📻 Mewgenics Radio</h1>

    <div class="now-playing">
      <p><strong>状态：</strong>{{ currentState }}</p>
      <p v-if="currentTrack">
        <strong>正在播放：</strong>
        {{ currentTrack.name }}
        <span v-if="currentTrack.songField">({{ currentTrack.songField }})</span>
      </p>
      <p v-else>未播放</p>
    </div>
    <!-- 音量控制 -->
    <div class="volume-control">
      <span class="volume-label">🔊</span>
    <input
      type="range"
      min="0"
      max="1"
      step="0.01"
      v-model="volume"
      @input="onVolumeChange"
      class="volume-slider"
      />
    </div>
    <div class="controls">
      <button v-if="!isPlaying" @click="play">▶ 开始电台</button>
      <template v-else>
        <button @click="togglePause">
          {{ isPaused ? '▶ 继续' : '⏸ 暂停' }}
        </button>
        <button @click="stop">⏹ 停止</button>
        <button @click="toggleSongsOnly">
          {{ songsOnlyMode ? '切回正常电台' : '纯歌曲模式' }}
        </button>
      </template>
    </div>

    <!-- 文件选择列表 -->
    <div class="file-list-panel">
      <h2>🎵 歌曲/音频列表</h2>
      <input
        v-model="searchQuery"
        type="text"
        placeholder="搜索文件名..."
        class="search-input"
      />
      <ul class="file-list">
        <li
          v-for="file in filteredFiles"
          :key="file.src"
          :class="{
            active: currentTrack?.src === file.src,
            selected: selectedFile?.src === file.src,
          }"
          @click="selectFile(file)"
        >
          <span class="folder-badge">{{ file.folder }}</span>
          <span class="file-name">{{ file.name }}</span>
          <button
            class="play-btn"
            @click.stop="playSelectedFile(file)"
            title="播放此文件"
          >
            ▶
          </button>
        </li>
      </ul>
      <div v-if="filteredFiles.length === 0" class="no-results">
        没有匹配的文件
      </div>
    </div>

    <div class="history">
      <h2>📋 最近播放</h2>
      <ul>
        <li v-for="(item, index) in history.slice(-5).reverse()" :key="index">
          [{{ item.state }}] {{ item.name }}
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRadioMachine } from '@/composables/useRadioMachine.js'
import { getAllAudioFiles } from '@/composables/useAudioLoader.js'

const {
  currentState,
  currentTrack,
  isPlaying,
  isPaused,
  history,
  songsOnlyMode,
  play,
  stop,
  togglePause,
  toggleSongsOnly,
  playNow,
  setVolume,       // 已在解构中
} = useRadioMachine()

// 音量控制
const volume = ref(1)
function onVolumeChange() {
  setVolume(volume.value)
}

// 文件列表
const allFiles = ref([])
const searchQuery = ref('')
const selectedFile = ref(null)

onMounted(() => {
  allFiles.value = getAllAudioFiles()
})

const filteredFiles = computed(() => {
  if (!searchQuery.value.trim()) return allFiles.value
  const q = searchQuery.value.toLowerCase()
  return allFiles.value.filter(f => f.name.toLowerCase().includes(q))
})

function selectFile(file) {
  selectedFile.value = file
}

function playSelectedFile(file) {
  playNow(file)
  selectedFile.value = file
}
</script>

<style scoped>
.radio-player {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
  font-family: 'Courier New', monospace;
  background: #1e1e1e;
  color: #e0e0e0;
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
h1 {
  text-align: center;
  color: #f0c040;
  margin: 0;
}
.now-playing {
  background: #2d2d2d;
  padding: 1rem;
  border-radius: 8px;
}
.controls {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}
button {
  background: #3a3a3a;
  color: #f0c040;
  border: 1px solid #555;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-family: inherit;
}
button:hover {
  background: #4a4a4a;
}
.file-list-panel {
  background: #2d2d2d;
  padding: 1rem;
  border-radius: 8px;
}
.search-input {
  width: 100%;
  padding: 0.5rem;
  margin-bottom: 0.5rem;
  background: #1e1e1e;
  border: 1px solid #555;
  color: #fff;
  border-radius: 4px;
  font-family: inherit;
}
.file-list {
  max-height: 200px;
  overflow-y: auto;
  list-style: none;
  padding: 0;
  margin: 0;
}
.file-list li {
  padding: 0.4rem 0.5rem;
  cursor: pointer;
  border-bottom: 1px solid #333;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
.file-list li:hover {
  background: #3a3a3a;
}
.file-list li.active {
  background: #4a4a0a;   /* 当前正在播放 */
}
.file-list li.selected {
  background: #2a3a4a;   /* 用户手动选中的高亮 */
}
.folder-badge {
  font-size: 0.7rem;
  background: #555;
  padding: 0.1rem 0.4rem;
  border-radius: 3px;
  color: #ccc;
  text-transform: uppercase;
  flex-shrink: 0;
}
.file-name {
  flex-grow: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.play-btn {
  background: transparent;
  border: 1px solid #555;
  color: #f0c040;
  padding: 0.2rem 0.5rem;
  font-size: 0.9rem;
  border-radius: 4px;
  cursor: pointer;
  flex-shrink: 0;
}
.play-btn:hover {
  background: #4a4a4a;
}
.no-results {
  text-align: center;
  color: #888;
  padding: 1rem;
}
.history {
  background: #2d2d2d;
  padding: 1rem;
  border-radius: 8px;
}
.history ul {
  list-style: none;
  padding: 0;
  max-height: 150px;
  overflow-y: auto;
  margin: 0;
}
.history li {
  font-size: 0.9em;
  color: #aaa;
  padding: 0.2rem 0;
}
.volume-control {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  margin: 0.5rem 0;
}

.volume-label {
  font-size: 1.2rem;
}

.volume-slider {
  width: 200px;
  height: 10px;
  background: #3a3a3a;
  outline: none;
  border-radius: 4px;
  cursor: pointer;
}

.volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 18px;
  height: 18px;
  background: #f0c040;
  border-radius: 50%;
  cursor: pointer;
  margin-top: -5px;  /* 调整对齐 */
}

.volume-slider::-moz-range-thumb {
  width: 18px;
  height: 18px;
  background: #f0c040;
  border: none;
  border-radius: 50%;
  cursor: pointer;
}

.volume-slider::-moz-range-track {
  height: 8px;
  background: #3a3a3a;
  border-radius: 4px;
}
</style>