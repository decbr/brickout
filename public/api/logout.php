<?php
require __DIR__ . '/includes/config.php';
require __DIR__ . '/includes/session.php';

if (resume_session_if_exists()) end_session();

header('Location: /');
exit;
