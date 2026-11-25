import { useState } from 'react';
import type { AppRoute } from './types/grid';
import { useGridStore } from './state/useGridStore';
import { OriginLoadingScreen } from './components/OriginLoadingScreen';
import { AppLayout } from './components/AppLayout';
import { resolveChannelRoute } from './utils/gridHelpers';
import { MainDashboardScreen } from './components/MainDashboardScreen';
import { BotCreationScreen } from './components/BotCreationScreen';
import { ToolLibraryScreen } from './components/ToolLibraryScreen';
import { CommandBuilderScreen } from './components/CommandBuilderScreen';
import { AutoModScreen } from './components/AutoModScreen';
import { LiveConsoleScreen } from './components/LiveConsoleScreen';
import { StatsDashboardScreen } from './components/StatsDashboardScreen';
import { MusicPlayerScreen } from './components/MusicPlayerScreen';
import { DoubtAssistantScreen } from './components/DoubtAssistantScreen';
import { SettingsScreen } from './components/SettingsScreen';

export function App() {
  const [route, setRoute] = useState<AppRoute>(() => {
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('autostart') === '1') {
      return 'dashboard';
    }
    return 'splash';
  });
  const store = useGridStore();

  if (route === 'splash' || route === 'grid_origin_loading') {
    return (
      <OriginLoadingScreen
        initialUsername={store.discordAccount.username}
        initialContact={store.discordAccount.contact}
        initialVerified={Boolean(store.discordAccount.verified)}
        initialDiscordId={store.discordAccount.discordId}
        onComplete={(payload) => {
          store.saveDiscordAccount(payload);
          setRoute('dashboard');
        }}
      />
    );
  }

  return (
    <AppLayout
      currentRoute={route}
      lang={store.lang}
      botStatus={store.botStatus}
      bots={store.bots}
      notifications={store.notifications}
      treeCategories={store.treeCategories}
      onNavigate={setRoute}
      onMarkAllRead={store.markAllNotificationsRead}
      onClearNotifications={store.clearNotifications}
    >
      {route === 'dashboard' && (
        <MainDashboardScreen
          lang={store.lang}
          botStatus={store.botStatus}
          bots={store.bots}
          onSelectBot={store.selectBot}
          onToggleOnline={store.toggleBotOnline}
          onNavigate={setRoute}
        />
      )}

      {route === 'bot_creation' && (
        <BotCreationScreen
          lang={store.lang}
          bots={store.bots}
          activeBotId={store.activeBot?.id ?? null}
          onDeploy={store.deployBot}
          onSelectBot={store.selectBot}
          onDeleteBot={store.deleteBot}
          onOpenDashboard={() => setRoute('dashboard')}
        />
      )}

      {route === 'tool_library' && (
        <ToolLibraryScreen
          lang={store.lang}
          categories={store.treeCategories}
          onChannelSelected={(channelId) => setRoute(resolveChannelRoute(channelId))}
          onAddChannel={store.addCustomChannel}
        />
      )}

      {route === 'command_builder' && (
        <CommandBuilderScreen
          lang={store.lang}
          commands={store.commands}
          onSaveCommand={store.saveCommand}
          onDeleteCommand={store.deleteCommand}
          onSaveToCloud={store.saveCommandsToCloud}
        />
      )}

      {route === 'auto_mod' && (
        <AutoModScreen
          lang={store.lang}
          config={store.autoModConfig}
          onConfigChanged={store.updateAutoModConfig}
          onDeployConfig={store.deployAutoModConfig}
        />
      )}

      {route === 'live_console' && (
        <LiveConsoleScreen
          lang={store.lang}
          logs={store.logs}
          isConnected={store.isConsoleConnected}
          autoScroll={store.autoScroll}
          onToggleConnection={store.toggleConsoleConnection}
          onToggleAutoScroll={store.toggleAutoScroll}
          onClearLogs={store.clearLogs}
        />
      )}

      {route === 'stats_dashboard' && (
        <StatsDashboardScreen
          lang={store.lang}
          stats={store.botStats}
          activityData={store.activityData}
        />
      )}

      {route === 'music_player' && (
        <MusicPlayerScreen
          lang={store.lang}
          state={store.musicState}
          onPlay={store.musicPlay}
          onPause={store.musicPause}
          onSkip={store.musicSkip}
          onStop={store.musicStop}
          onAddTrack={store.musicAddTrack}
        />
      )}

      {route === 'doubt_assistant' && (
        <DoubtAssistantScreen
          lang={store.lang}
          messages={store.messages}
          notes={store.notes}
          onAddMessage={store.addChatMessage}
          onAddNote={store.addNote}
          onDeleteNote={store.deleteNote}
        />
      )}

      {route === 'settings' && (
        <SettingsScreen
          onOpenCovers={() => setRoute('grid_origin_loading')}
          onResetDemoData={store.resetAllDemoData}
        />
      )}
    </AppLayout>
  );
}

export default App;
