// 투두리스트 애플리케이션
class TodoApp {
    constructor() {
        this.todos = [];
        this.currentDate = new Date();
        this.selectedDate = new Date();
        this.currentView = 'list';
        
        this.init();
    }

    init() {
        this.loadTodos();
        this.setupEventListeners();
        this.render(); 
    }

    setupEventListeners() {
        document.getElementById('addBtn').addEventListener('click', () => this.addTodo());
        document.getElementById('todoInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        document.getElementById('listView').addEventListener('click', () => this.switchView('list'));
        document.getElementById('calendarView').addEventListener('click', () => this.switchView('calendar'));

        // 달력 네비게이션
        document.getElementById('prevMonth').addEventListener('click', () => this.changeMonth(-1));
        document.getElementById('nextMonth').addEventListener('click', () => this.changeMonth(1));

        document.getElementById('todoDate').value = this.formatDate(new Date());
    }


    addTodo() {
        const input = document.getElementById('todoInput');
        const dateInput = document.getElementById('todoDate');
        
        const text = input.value.trim();
        const date = dateInput.value;
        
        if (!text) {
            alert('할 일을 입력해주세요!');
            return;
        }
        
        if (!date) {
            alert('날짜를 선택해주세요!');
            return;
        }

        const todo = {
            id: Date.now(),
            text: text,
            date: date,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.push(todo);
        this.saveTodos();
        this.render();
        
        input.value = '';
        input.focus();
    }

    deleteTodo(id) {
        this.todos = this.todos.filter(todo => todo.id !== id);
        this.saveTodos();
        this.render();
    }

    toggleTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveTodos();
            this.render();
        }
    }

    editTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (!todo) return;

        const newText = prompt('할 일을 수정하세요:', todo.text);
        if (newText && newText.trim() !== todo.text) {
            todo.text = newText.trim();
            this.saveTodos();
            this.render();
        }
    }

    switchView(view) {
        this.currentView = view;
        
        document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
        document.getElementById(view + 'View').classList.add('active');
        
        document.getElementById('listSection').classList.toggle('hidden', view !== 'list');
        document.getElementById('calendarSection').classList.toggle('hidden', view !== 'calendar');

        this.render();
    }

    render() {
        this.renderList();
        if (this.currentView === 'calendar') {
            this.renderCalendar();
            this.renderSelectedDateTodos();
        }
    }

    renderList() {
        const todoList = document.getElementById('todoList');
        todoList.innerHTML = '';

        if (this.todos.length === 0) {
            todoList.innerHTML = '<li style="text-align: center; color: #999; padding: 20px;">할 일이 없습니다.</li>';
            return;
        }

        const sortedTodos = [...this.todos].sort((a, b) => new Date(a.date) - new Date(b.date));

        sortedTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            
            li.innerHTML = `
                <div class="todo-content">
                    <span class="todo-text">${this.escapeHtml(todo.text)}</span>
                    <span class="todo-date">${this.formatDisplayDate(todo.date)}</span>
                </div>
                <div class="todo-actions">
                    <button class="todo-btn complete-btn" onclick="app.toggleTodo(${todo.id})">
                        ${todo.completed ? '완료취소' : '완료'}
                    </button>
                    <button class="todo-btn edit-btn" onclick="app.editTodo(${todo.id})">수정</button>
                    <button class="todo-btn delete-btn" onclick="app.deleteTodo(${todo.id})">삭제</button>
                </div>
            `;
            
            todoList.appendChild(li);
        });
    }

    // 달력 렌더링
    renderCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        document.getElementById('currentMonth').textContent = 
            `${year}년 ${month + 1}월`;

        const calendarDays = document.getElementById('calendarDays');
        calendarDays.innerHTML = '';

        const firstDay = new Date(year, month, 1);
        const startingDay = firstDay.getDay(); // 0 (일) - 6 (토)
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const prevMonthDays = new Date(year, month, 0).getDate();

        // 이전 달 날짜 채우기
        for (let i = 0; i < startingDay; i++) {
            const dayElement = document.createElement('div');
            dayElement.classList.add('calendar-day', 'other-month');
            const dayNumber = prevMonthDays - startingDay + i + 1;
            dayElement.innerHTML = `<div class="day-number">${dayNumber}</div>`;
            calendarDays.appendChild(dayElement);
        }

        // 현재 달 날짜 채우기
        for (let i = 1; i <= daysInMonth; i++) {
            const date = new Date(year, month, i);
            const dayElement = document.createElement('div');
            dayElement.classList.add('calendar-day');
            
            // 요일별 색상 클래스 추가
            const dayOfWeek = date.getDay();
            if (dayOfWeek === 0) { // 일요일
                dayElement.classList.add('sunday');
            } else if (dayOfWeek === 6) { // 토요일
                dayElement.classList.add('saturday');
            }
            
            if (this.isSameDate(date, new Date())) {
                dayElement.classList.add('today');
            }
            
            if (this.selectedDate && this.isSameDate(date, this.selectedDate)) {
                dayElement.classList.add('selected');
            }

            dayElement.innerHTML = `<div class="day-number">${i}</div>`;
            dayElement.addEventListener('click', () => {
                this.selectDate(date);
            });
            calendarDays.appendChild(dayElement);
        }

        // 다음 달 날짜 채우기 (총 42개 셀 채우기)
        const totalDaysRendered = startingDay + daysInMonth;
        const remainingDays = 42 - totalDaysRendered;
        for (let i = 1; i <= remainingDays; i++) {
            const dayElement = document.createElement('div');
            dayElement.classList.add('calendar-day', 'other-month');
            dayElement.innerHTML = `<div class="day-number">${i}</div>`;
            calendarDays.appendChild(dayElement);
        }
    }

    // 날짜 선택
    selectDate(date) {
        this.selectedDate = date;
        this.renderCalendar();
        this.renderSelectedDateTodos();
    }

    // 선택된 날짜의 할 일 렌더링
    renderSelectedDateTodos() {
        const dateStr = this.formatDate(this.selectedDate);
        const dayTodos = this.todos.filter(todo => todo.date === dateStr);
        
        document.getElementById('selectedDateTitle').textContent = 
            `${this.selectedDate.getFullYear()}년 ${this.selectedDate.getMonth() + 1}월 ${this.selectedDate.getDate()}일`;
        
        const todoList = document.getElementById('selectedDateTodos');
        todoList.innerHTML = '';
        
        if (dayTodos.length === 0) {
            todoList.innerHTML = '<li style="text-align: center; color: #999; padding: 20px;">이 날의 할 일이 없습니다.</li>';
            return;
        }
        
        dayTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `date-todo-item ${todo.completed ? 'completed' : ''}`;
            
            li.innerHTML = `
                <span class="date-todo-text">${this.escapeHtml(todo.text)}</span>
                <div class="date-todo-actions">
                    <button class="date-todo-btn complete-btn" onclick="app.toggleTodo(${todo.id})">
                        ${todo.completed ? '완료취소' : '완료'}
                    </button>
                    <button class="date-todo-btn edit-btn" onclick="app.editTodo(${todo.id})">수정</button>
                    <button class="date-todo-btn delete-btn" onclick="app.deleteTodo(${todo.id})">삭제</button>
                </div>
            `;
            
            todoList.appendChild(li);
        });
    }

    // 달 변경
    changeMonth(direction) {
        this.currentDate.setMonth(this.currentDate.getMonth() + direction);
        this.renderCalendar();
        this.renderSelectedDateTodos();
    }

    loadTodos() {
        const saved = localStorage.getItem('todos');
        if (saved) {
            this.todos = JSON.parse(saved);
        }
    }

    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    formatDate(date) {
        return date.toISOString().split('T')[0];
    }

    formatDisplayDate(dateStr) {
        const date = new Date(dateStr);
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        if (this.isSameDate(date, today)) {
            return '오늘';
        } else if (this.isSameDate(date, yesterday)) {
            return '어제';
        } else if (this.isSameDate(date, tomorrow)) {
            return '내일';
        } else {
            return `${date.getMonth() + 1}월 ${date.getDate()}일`;
        }
    }

    isSameDate(date1, date2) {
        return date1.getFullYear() === date2.getFullYear() &&
               date1.getMonth() === date2.getMonth() &&
               date1.getDate() === date2.getDate();
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

const app = new TodoApp();
