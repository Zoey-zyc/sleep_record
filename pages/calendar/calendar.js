const app = getApp();

Page({
  data: {
    currentDate: null,
    currentMonth: '',
    weekdays: ['日', '一', '二', '三', '四', '五', '六'],
    calendarDays: [],
    recordType: 'A',
    intervals: {},
    sleepRecords: {},
    currentIntervals: {},
    showModal: false,
    selectedDate: '',
    inputValue: null,
    hours: ['21', '22', '23', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20']
  },

  onLoad() {
    this.setData({
      currentDate: new Date(),
      recordType: app.globalData.recordType,
      intervals: app.globalData.intervals,
      sleepRecords: app.globalData.sleepRecords,
      calendarDays: []
    });
    this.updateCurrentIntervals();
    this.renderCalendar();
  },

  onShow() {
    this.setData({
      intervals: app.globalData.intervals,
      sleepRecords: app.globalData.sleepRecords
    });
    this.updateCurrentIntervals();
    this.renderCalendar();
  },

  updateCurrentIntervals() {
    const { recordType, intervals } = this.data;
    this.setData({
      currentIntervals: intervals[recordType === 'A' ? 'bedTime' : 'duration']
    });
  },

  switchMode(e) {
    const mode = e.currentTarget.dataset.mode;
    if (mode !== this.data.recordType) {
      this.setData({ recordType: mode });
      app.globalData.recordType = mode;
      app.saveData();
      this.updateCurrentIntervals();
      this.renderCalendar();
    }
  },

  renderCalendar() {
    const { currentDate, recordType, intervals, sleepRecords } = this.data;
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
    
    this.setData({
      currentMonth: `${year}年 ${monthNames[month]}`
    });
    
    const firstDay = new Date(year, month, 1);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const recordKey = recordType === 'A' ? 'bedTime' : 'duration';
    
    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      
      const dateStr = this.formatDate(date);
      const value = sleepRecords[recordKey][dateStr];
      
      let color = 'transparent';
      let textColor = '#333';
      let displayValue = '';
      
      if (value !== undefined && value !== null) {
        if (recordType === 'A') {
          const result = app.getBedTimeColor(value);
          color = result.color;
          textColor = result.textColor;
          displayValue = this.formatBedTime(value);
        } else {
          const result = app.getDurationColor(value);
          color = result.color;
          textColor = result.textColor;
          displayValue = `${value}h`;
        }
      }
      
      days.push({
        day: date.getDate(),
        dateStr: dateStr,
        isCurrentMonth: date.getMonth() === month,
        value: value,
        displayValue: displayValue,
        color: color,
        textColor: textColor
      });
    }
    
    this.setData({ calendarDays: days });
  },

  formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  },

  prevMonth() {
    const { currentDate } = this.data;
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    this.setData({ currentDate: newDate });
    this.renderCalendar();
  },

  nextMonth() {
    const { currentDate } = this.data;
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    this.setData({ currentDate: newDate });
    this.renderCalendar();
  },

  onDayTap(e) {
    const { date } = e.currentTarget.dataset;
    const { recordType, sleepRecords } = this.data;
    const recordKey = recordType === 'A' ? 'bedTime' : 'duration';
    const existingValue = sleepRecords[recordKey][date];
    
    this.setData({
      showModal: true,
      selectedDate: date,
      inputValue: existingValue !== undefined && existingValue !== null ? existingValue : null
    });
  },

  closeModal() {
    this.setData({
      showModal: false,
      selectedDate: '',
      inputValue: null
    });
  },

  onValueChange(e) {
    const index = parseInt(e.detail.value);
    const value = parseInt(this.data.hours[index]);
    this.setData({ inputValue: value });
  },

  onValueInput(e) {
    this.setData({
      inputValue: parseFloat(e.detail.value)
    });
  },

  setQuickValue(e) {
    const value = parseInt(e.currentTarget.dataset.value);
    this.setData({ inputValue: value + ':00' });
  },

  onBedTimeInput(e) {
    let value = e.detail.value;
    this.setData({ inputValue: value });
  },

  saveRecord() {
    const { selectedDate, inputValue, recordType } = this.data;
    
    if (inputValue === null || inputValue === '') {
      wx.showToast({
        title: '请输入有效值',
        icon: 'none'
      });
      return;
    }
    
    let value;
    if (recordType === 'A') {
      value = this.parseBedTime(inputValue);
      if (value === null) {
        wx.showToast({
          title: '时间格式如 21:30',
          icon: 'none'
        });
        return;
      }
    } else {
      value = parseFloat(inputValue);
      if (isNaN(value) || value < 0 || value > 24) {
        wx.showToast({
          title: '请输入0-24之间的数值',
          icon: 'none'
        });
        return;
      }
    }
    
    const recordKey = recordType === 'A' ? 'bedTime' : 'duration';
    app.globalData.sleepRecords[recordKey][selectedDate] = value;
    app.saveData();
    
    this.setData({
      sleepRecords: app.globalData.sleepRecords
    });
    
    this.renderCalendar();
    this.closeModal();
    
    wx.showToast({
      title: '保存成功',
      icon: 'success'
    });
  },

  parseBedTime(timeStr) {
    if (!timeStr || typeof timeStr !== 'string') return null;
    const parts = timeStr.split(':');
    if (parts.length !== 2) return null;
    const hour = parseInt(parts[0]);
    const minute = parseInt(parts[1]);
    if (isNaN(hour) || isNaN(minute)) return null;
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
    return hour + minute / 60;
  },

  formatBedTime(value) {
    if (value === null || value === undefined) return '';
    const hour = Math.floor(value);
    const minute = Math.round((value - hour) * 60);
    return `${hour}:${String(minute).padStart(2, '0')}`;
  },

  deleteRecord() {
    const { selectedDate, recordType } = this.data;
    const recordKey = recordType === 'A' ? 'bedTime' : 'duration';
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条记录吗？',
      success: (res) => {
        if (res.confirm) {
          delete app.globalData.sleepRecords[recordKey][selectedDate];
          app.saveData();
          
          this.setData({
            sleepRecords: app.globalData.sleepRecords
          });
          
          this.renderCalendar();
          this.closeModal();
          
          wx.showToast({
            title: '已删除',
            icon: 'success'
          });
        }
      }
    });
  },

  goToSettings() {
    wx.navigateTo({
      url: '/pages/settings/settings'
    });
  }
});