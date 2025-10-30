import { useEffect, useState } from 'react';
import { initialize } from '@microsoft/power-apps/app';
import { SystemusersService } from './generated/services/SystemusersService';
import type { Systemusers } from './generated/models/SystemusersModel';
import DataTableUsers from './DataTableUsers';
import { Spinner, Title3, makeStyles, tokens } from '@fluentui/react-components';

const useStyles = makeStyles({
  container: {
    padding: tokens.spacingVerticalXXL,
    maxWidth: '1400px',
    margin: '0 auto',
  },
  header: {
    marginBottom: tokens.spacingVerticalXL,
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '400px',
    gap: tokens.spacingVerticalL,
  },
});

function App() {
  const styles = useStyles();
  const [isInitialized, setIsInitialized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<Systemusers[]>([]);
  // Initialize Power Apps SDK
  useEffect(() => {
    const init = async () => {
      try {
        await initialize();
        setIsInitialized(true);
      } catch (err) {
        console.error('Failed to initialize Power Apps SDK:', err);
        setLoading(false);
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (!isInitialized) return;

    const loadUsers = async () => {
      try {
        setLoading(true);

        const result = await SystemusersService.getAll({
          select: [
            'systemuserid',
            'fullname',
            'internalemailaddress',
            'isdisabled',
            'domainname',
            'title',
          ],
          orderBy: ['fullname asc'],
          top: 100,
        });

        if (result.success && result.data) {
          // Convert object with numeric keys to array
          const usersArray = Object.values(result.data) as Systemusers[];
          setUsers(usersArray);
        }
      } catch (err) {
        console.error('Failed to load users:', err);
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, [isInitialized]);
  if (!isInitialized || loading) {
    return (
      <div className={styles.loadingContainer}>
        <Spinner size="extra-large" label={!isInitialized ? "Initializing Power Apps SDK..." : "Loading users..."} />
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <Title3>Dataverse Users</Title3>
      </div>
      <DataTableUsers items={users} />
    </div>
  );
}

export default App
