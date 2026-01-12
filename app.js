App({
  onLaunch() {
    this.loadData();
  },
  
  globalData: {
    recordType: 'A',
    sleepRecords: {
      bedTime: {},
      duration: {}
    },
    intervals: {
      bedTime: {
        1: { min: 21, max: 23, color: '#4CAF50' },
        2: { min: 23, max: 24, color: '#FFC107' },
        3: { min: 0, max: 6, color: '#F44336' }
      },
      duration: {
        1: { min: 7, max: 9, color: '#4CAF50' },
        2: { min: 6, max: 10, color: '#FFC107' },
        3: { min: 0, max: 24, color: '#F44336' }
      }
    }
  },
  
  loadData() {
    try {
      const recordType = wx.getStorageSync('recordType');
      const sleepRecords = wx.getStorageSync('sleepRecords');
      const intervals = wx.getStorageSync('intervals');
      
      if (recordType) {
        this.globalData.recordType = recordType;
      }
      
      if (sleepRecords) {
        this.globalData.sleepRecords = sleepRecords;
      }
      
      if (intervals) {
        this.globalData.intervals = intervals;
      }
    } catch (e) {
      console.error('加载数据失败:', e);
    }
  },
  
  saveData() {
    try {
      wx.setStorageSync('recordType', this.globalData.recordType);
      wx.setStorageSync('sleepRecords', this.globalData.sleepRecords);
      wx.setStorageSync('intervals', this.globalData.intervals);
    } catch (e) {
      console.error('保存数据失败:', e);
    }
  },
  
  getInterval(type, value) {
    const intervals = this.globalData.intervals[type];
    
    if (!intervals) return null;
    
    if (value >= intervals[1].min && value <= intervals[1].max) {
      return 1;
    } else if (value >= intervals[2].min && value <= intervals[2].max) {
      return 2;
    } else {
      return 3;
    }
  },
  
  getBedTimeColor(hour) {
    const intervals = this.globalData.intervals.bedTime;
    
    if (hour >= intervals[1].min && hour <= intervals[1].max) {
      return { color: intervals[1].color, textColor: '#ffffff' };
    } else if (hour >= intervals[2].min && hour <= intervals[2].max) {
      return { color: intervals[2].color, textColor: '#2c3e50' };
    } else {
      return { color: intervals[3].color, textColor: '#ffffff' };
    }
  },
  
  getDurationColor(duration) {
    const intervals = this.globalData.intervals.duration;
    
    if (duration >= intervals[1].min && duration <= intervals[1].max) {
      return { color: intervals[1].color, textColor: '#ffffff' };
    } else if (duration >= intervals[2].min && duration <= intervals[2].max) {
      return { color: intervals[2].color, textColor: '#2c3e50' };
    } else {
      return { color: intervals[3].color, textColor: '#ffffff' };
    }
  }
});