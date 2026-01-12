const app = getApp();

Page({
  data: {
    activeTab: 'bedTime',
    intervals: {},
    colorOptions: [
      '#4CAF50', '#8BC34A', '#CDDC39', 
      '#FFC107', '#FF9800', '#FF5722',
      '#F44336', '#E91E63', '#9C27B0',
      '#2196F3', '#03A9F4', '#00BCD4'
    ]
  },

  onLoad() {
    this.setData({
      intervals: app.globalData.intervals
    });
  },

  onShow() {
    this.setData({
      intervals: app.globalData.intervals
    });
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ activeTab: tab });
  },

  onInputChange(e) {
    const { type, id, field } = e.currentTarget.dataset;
    const value = parseFloat(e.detail.value);
    this.setData({
      [`intervals.${type}.${id}.${field}`]: isNaN(value) ? 0 : value
    });
  },

  formatHoursToTime(value) {
    if (value === undefined || value === null) return '';
    const hour = Math.floor(value);
    const minute = Math.round((value - hour) * 60);
    return `${hour}:${String(minute).padStart(2, '0')}`;
  },

  parseTimeToHours(timeStr) {
    if (!timeStr || typeof timeStr !== 'string') return null;
    const parts = timeStr.split(':');
    if (parts.length !== 2) return null;
    const hour = parseInt(parts[0]);
    const minute = parseInt(parts[1]);
    if (isNaN(hour) || isNaN(minute)) return null;
    if (hour < 0 || hour > 24 || minute < 0 || minute > 59) return null;
    return hour + minute / 60;
  },

  onBedTimeInput(e) {
    const { type, id, field } = e.currentTarget.dataset;
    const value = e.detail.value;
    const hours = this.parseTimeToHours(value);
    if (hours !== null) {
      this.setData({
        [`intervals.${type}.${id}.${field}`]: hours
      });
    }
  },

  selectColor(e) {
    const { type, id, color } = e.currentTarget.dataset;
    this.setData({
      [`intervals.${type}.${id}.color`]: color
    });
  },

  onColorInput(e) {
    const { type, id } = e.currentTarget.dataset;
    let value = e.detail.value;
    if (!value.startsWith('#')) {
      value = '#' + value;
    }
    if (value.length === 7) {
      this.setData({
        [`intervals.${type}.${id}.color`]: value
      });
    }
  },

  saveSettings() {
    const { intervals } = this.data;
    
    const validations = [
      { type: 'bedTime', name: '入睡时间' },
      { type: 'duration', name: '睡眠时长' }
    ];
    
    for (const val of validations) {
      const data = intervals[val.type];
      
      for (let i = 1; i <= 3; i++) {
        if (data[i].min >= data[i].max) {
          wx.showToast({
            title: `${val.name}${i}区间最小值必须小于最大值`,
            icon: 'none'
          });
          return;
        }
      }
    }
    
    app.globalData.intervals = intervals;
    app.saveData();
    
    wx.showToast({
      title: '保存成功',
      icon: 'success'
    });
    
    setTimeout(() => {
      this.goBack();
    }, 1500);
  },

  goBack() {
    wx.navigateBack();
  }
});