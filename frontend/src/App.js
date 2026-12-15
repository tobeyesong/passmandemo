/** @format */
import React from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { FavoritesProvider } from "./hooks/useFavorites";
import DashboardScreen from "./components/screens/DashboardScreen";
import PasswordsScreen from "./components/screens/PasswordScreen";
import NotesScreen from "./components/screens/NoteScreen";
import AddressScreen from "./components/screens/AddressScreen";

import AddPasswordModal from "./components/modal/AddPasswordModal";
import EditPasswordModal from "./components/modal/EditPasswordModal";
import DeletePasswordModal from "./components/modal/DeletePasswordModal";

import AddNoteModal from "./components/modal/AddNoteModal";
import DeleteNoteModal from "./components/modal/DeleteNoteModal";
import EditNoteModal from "./components/modal/EditNoteModal";

import DemoScreen from "./components/screens/DemoScreen";
import { demoFavorites } from "./lib/demoVault";
import SearchScreen from "./components/screens/SearchScreen";
import TourScreen from "./components/screens/TourScreen";

//Toastify
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const AppRoutes = () => {
  const location = useLocation();
  const backgroundLocation = location.state?.backgroundLocation;
  const navigate = useNavigate();

  React.useEffect(() => {
    const openSearch = (event) => {
      if (
        event.key.toLowerCase() !== "k" ||
        !(event.metaKey || event.ctrlKey) ||
        event.altKey ||
        event.shiftKey ||
        backgroundLocation ||
        ![
          "/",
          "/dashboard",
          "/passwords",
          "/notes",
          "/favorites",
          "/search",
        ].includes(location.pathname)
      )
        return;

      event.preventDefault();
      if (location.pathname === "/search") {
        document.getElementById("vault-search")?.focus();
      } else {
        navigate("/search");
      }
    };
    window.addEventListener("keydown", openSearch);
    return () => window.removeEventListener("keydown", openSearch);
  }, [backgroundLocation, location.pathname, navigate]);

  return (
    <React.Fragment>
      <Routes location={backgroundLocation || location}>
        <Route path='/' element={<DashboardScreen />} />
        <Route path='/dashboard' element={<DashboardScreen />} />
        <Route path='/search' element={<SearchScreen key='all' />} />
        <Route
          path='/favorites'
          element={<SearchScreen key='favorites' favoritesOnly />}
        />
        <Route path='/passwords' element={<PasswordsScreen />} />
        <Route path='/passwords/add' element={<AddPasswordModal />} />
        <Route path='/password/:id/delete' element={<DeletePasswordModal />} />
        <Route path='/password/:id/edit' element={<EditPasswordModal />} />
        <Route path='/add/note' element={<AddNoteModal />} />
        <Route path='/notes' element={<NotesScreen />} />
        <Route path='/note/:id/delete' element={<DeleteNoteModal />} />
        <Route path='/note/:id/edit' element={<EditNoteModal />} />
        <Route path='/addresses' element={<AddressScreen />} />
      </Routes>

      {backgroundLocation && (
        <Routes>
          <Route path='/passwords/add' element={<AddPasswordModal />} />
          <Route path='/add/note' element={<AddNoteModal />} />
          <Route
            path='/password/:id/delete'
            element={<DeletePasswordModal />}
          />
          <Route path='/password/:id/edit' element={<EditPasswordModal />} />
          <Route path='/note/:id/delete' element={<DeleteNoteModal />} />
          <Route path='/note/:id/edit' element={<EditNoteModal />} />
        </Routes>
      )}
    </React.Fragment>
  );
};

export const VaultRoutes = ({ shared = false }) => (
  <Routes>
    <Route path='/tour' element={<TourScreen shared={shared} />} />
    <Route
      path='*'
      element={
        shared ? (
          <FavoritesProvider>
            <AppRoutes />
          </FavoritesProvider>
        ) : (
          <FavoritesProvider
            storageKey='passman.sample.favorites.v1'
            defaults={demoFavorites}>
            <DemoScreen />
          </FavoritesProvider>
        )
      }
    />
  </Routes>
);

// Cross this boundary only via a full document navigation. All shared CRUD
// links, including modal background locations, stay under the same basename.
const App = () => {
  const shared = /^\/shared(?:\/|$)/.test(window.location.pathname);
  return (
    <Router basename={shared ? "/shared" : "/"}>
      <ToastContainer className='' autoClose={3500} />
      <VaultRoutes shared={shared} />
    </Router>
  );
};

export default App;
