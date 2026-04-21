import Timer from '@/components/Timer';
import TaskList from '@/components/TaskList';
import styles from './page.module.css';

export default function Home() {
  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>ARRAKIS COMMAND</h1>
        <p className={styles.subtitle}>PROTOCOL 04: TIME AND DIRECTIVE MANAGEMENT</p>
      </header>

      <div className={styles.dashboard}>
        <div className={styles.column}>
          <Timer />
        </div>
        <div className={styles.column}>
          <TaskList />
        </div>
      </div>
    </main>
  );
}
