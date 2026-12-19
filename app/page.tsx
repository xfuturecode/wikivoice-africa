"use client";

import * as React from "react";
import {
  Box,
  Container,
  CssBaseline,
  Typography,
  Card,
  CardContent,
  Button,
  Chip,
  AppBar,
  Toolbar,
  IconButton,
  Divider,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import RecordIcon from "@mui/icons-material/Mic";
import SmartphoneIcon from "@mui/icons-material/Smartphone";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import LanguageIcon from "@mui/icons-material/Language";
import DescriptionIcon from "@mui/icons-material/Description";

export default function LandingPage() {
  return (
    <Box
      component="div"
      sx={{
        bgcolor: "background.paper",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <CssBaseline />
      <AppBar
        position="static"
        sx={{ bgcolor: "transparent", color: "text.primary", borderBottom: "none", boxShadow: "none" }}
        elevation={0}
      >
        <Toolbar>
          <Box
            component="div"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              fontWeight: 800,
              fontSize: 20,
              letterSpacing: "-0.5px",
              color: "text.primary",
            }}
          >
            <RecordIcon sx={{ color: "primary.main" }} fontSize="small" />
            <span>WikiVoice-Africa</span>
          </Box>
          <Box component="div" sx={{ flexGrow: 1 }} />
          <IconButton size="small" sx={{ color: "text.primary", ml: 2 }} edge="start">
            <MenuIcon />
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 6 }}>
        {/* Hero */}
        <Box
          component="div"
          sx={{
            textAlign: "center",
            py: 6,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <Box
            component="div"
            sx={{
              width: 64,
              height: 64,
              borderRadius: 4,
              bgcolor: "primary.main",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              mb: 2,
            }}
          >
            <RecordIcon sx={{ color: "common.white", width: 32, height: 32 }} />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>
            WikiVoice-Africa
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ mb: 4, maxWidth: 560, lineHeight: 1.6 }}
          >
            L’assistant de contribution vocale hors-ligne pour Wikipédia, Wiktionnaire et
            Wikimedia Commons. Enregistrez des prononciations, des définitions et des
            ébauches d’articles en langues africaines où que vous soyez, même
            sans connexion, et publiez-les sur Wikimedia Commons au retour du réseau.
          </Typography>
          <Box
            component="div"
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 2,
              justifyContent: "center",
              mb: 6,
            }}
          >
            <Box component="div" sx={{ minWidth: 200 }}>
              <Button
                size="large"
                variant="contained"
                startIcon={<SmartphoneIcon />}
                component="a"
                href="/voice-africa"
              >
                Commencer l’enregistrement
              </Button>
            </Box>
          </Box>
        </Box>

        <Divider sx={{ my: 6 }} />

        {/* Why */}
        <Box component="div" sx={{ textAlign: "center", mb: 8 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 2, color: "text.primary" }}>
            Pourquoi WikiVoice-Africa ?
          </Typography>
          <Box
            component="div"
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 3,
              justifyContent: "center",
            }}
          >
            {[
              {
                icon: <LanguageIcon />,
                title: "Barrière linguistique",
                text:
                  "Locuteurs de langues africaines (Swahili, Lingala, Hausa, Yorùbá, Wolof...), écrivez à l’oral sans clavier adapté.",
              },
              {
                icon: <CloudUploadIcon />,
                title: "100 % hors-ligne",
                text:
                  "Enregistrez et stockez localement (IndexedDB). La synchronisation vers Wikimedia Commons se fait au retour de la connexion.",
              },
              {
                icon: <DescriptionIcon />,
                title: "Wikitexte généré",
                text:
                  "Bloc {{Information}} et licence CC-BY-SA-4.0 préremplis, nom de fichier aux conventions Commons.",
              },
            ].map((item, i) => (
              <Box
                component="div"
                key={i}
                sx={{ xs: 12, md: 300, display: "flex", flexDirection: "column", gap: 2, p: 3, border: 1, borderColor: "divider", borderRadius: 2, bgcolor: "background.paper" }}
              >
                <Box
                  component="div"
                  sx={{
                    p: 1.5,
                    bgcolor: "primary.light",
                    borderRadius: 2,
                    color: "primary.contrastText",
                    width: 32,
                    height: 32,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {item.icon}
                </Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "text.primary" }}>
                  {item.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {item.text}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* How it works */}
        <Box component="div" sx={{ textAlign: "center", mb: 8 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 2, color: "text.primary" }}>
            Un parcours en 3 étapes
          </Typography>
          <Box
            component="div"
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 3,
              justifyContent: "center",
            }}
          >
            {[
              { num: "1", title: "Enregistrer", text: "Appuyez pour parler, visualisez l’onde, écoutez avant de sauvegarder." },
              { num: "2", title: "Vérifier", text: "Ajoutez titre, langue ISO, catégorie, auteur et acceptez la licence CC-BY-SA-4.0." },
              { num: "3", title: "Synchroniser", text: "Exportez l’audio .ogg et le bloc Wikitexte préparé pour Wikimedia Commons." },
            ].map((step, i) => (
              <Box
                component="div"
                key={i}
                sx={{ xs: 12, md: 300, display: "flex", flexDirection: "column", gap: 2, p: 3, border: 1, borderColor: "divider", borderRadius: 2, bgcolor: "background.paper" }}
              >
                <Box
                  component="div"
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: "50%",
                    bgcolor: "primary.main",
                    color: "common.white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    mb: 1,
                  }}
                >
                  {step.num}
                </Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "text.primary" }}>
                  {step.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {step.text}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Languages */}
        <Box component="div" sx={{ mb: 8, borderTop: 1, pt: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 2, color: "text.primary" }}>
            Langues supportées
          </Typography>
          <Box
            component="div"
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 1,
              justifyContent: "center",
            }}
          >
            {["Swahili (sw)", "English (en)", "Hausa (ha)", "Yorùbá (yo)", "Wolof (wo)", "Lingala (ln)", "Luganda (lg)", "Igbo (ig)", "Zulu (zu)", "Xhosa (xh)", "Amharique (am)", "Français (fr)"].map((lang, i) => (
              <Chip key={i} label={lang} size="small" variant="outlined" sx={{ mb: 1 }} />
            ))}
          </Box>
        </Box>

        {/* CTA */}
        <Card
          component="div"
          sx={{ p: 4, textAlign: "center", my: 8, bgcolor: "primary.main" }}
        >
          <CardContent>
            <Typography variant="h5" sx={{ fontWeight: 800, color: "common.white", mb: 3 }}>
              Contribuez à la connaissance libre, en africain.
            </Typography>
            <Typography
              variant="body1"
              color="common.white"
              sx={{ mb: 3, opacity: 0.9 }}
            >
              Démarrez l’enregistrement hors-ligne en un clic. Aucune installation, aucun
              modèle d’IA lourd n’est requis.
            </Typography>
            <Button
              size="large"
              variant="outlined"
              color="inherit"
              component="a"
              href="/voice-africa"
              sx={{ minWidth: 200 }}
            >
              Ouvrir l’enregistreur
            </Button>
          </CardContent>
        </Card>
      </Container>

      <Box
        component="footer"
        sx={{
          borderTop: 1,
          bgcolor: "background.default",
          py: 3,
          mt: "auto",
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="caption" color="text.secondary" sx={{ textAlign: "center", fontSize: "0.75rem" }}>
            WikiVoice-Africa · Hackathon Innov-A-Thon 2026 · Données stockées localement dans le navigateur
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}
