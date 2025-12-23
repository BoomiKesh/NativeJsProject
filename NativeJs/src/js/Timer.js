class Timer {
    constructor() {
        this.timers = new Map();
    }

    createTimer(name, duration) {
        const timer = {
            name,
            duration,
            remaining: duration,
            intervalId: null,
            onUpdate: null,
            onComplete: null,
            promise: null,
            resolve: null,
            reject: null
        };

        timer.promise = new Promise((resolve, reject) => {
            timer.resolve = resolve;
            timer.reject = reject;
        });

        this.timers.set(name, timer);
        return timer;
    }

    startTimer(name, onUpdate, onComplete) {
        const timer = this.timers.get(name);
        if (!timer || timer.intervalId) return timer?.promise;

        timer.onUpdate = onUpdate;
        timer.onComplete = onComplete;

        timer.intervalId = setInterval(() => {
            timer.remaining--;

            const timeString = this.formatTime(timer.remaining);
            if (timer.onUpdate) {
                timer.onUpdate(timeString, timer.remaining);
            }

            if (timer.remaining <= 0) {
                this.stopTimer(name);
                if (timer.onComplete) {
                    timer.onComplete();
                }
                timer.resolve(`Таймер "${name}" завершен`);
            }
        }, 1000);

        return timer.promise;
    }

    stopTimer(name) {
        const timer = this.timers.get(name);
        if (timer && timer.intervalId) {
            clearInterval(timer.intervalId);
            timer.intervalId = null;
        }
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `Осталось ${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')} мин`;
    }
}

export default Timer;