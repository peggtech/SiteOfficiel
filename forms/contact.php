<?php
  /**
  * Nécessite la bibliothèque « PHP Email Form »
  * La bibliothèque « PHP Email Form » est disponible uniquement dans la version professionnelle du modèle
  * La bibliothèque doit être placée dans : vendor/php-email-form/php-email-form.php
  * Pour plus d’informations et d’aide : https://bootstrapmade.com/php-email-form/
  */

  // Remplacez contact@example.com par votre véritable adresse de réception
  $receiving_email_address = 'contact@example.com';

  if( file_exists($php_email_form = '../assets/vendor/php-email-form/php-email-form.php' )) {
    include( $php_email_form );
  } else {
    die( 'Impossible de charger la bibliothèque « PHP Email Form » !');
  }

  $contact = new PHP_Email_Form;
  $contact->ajax = true;
  
  $contact->to = $receiving_email_address;
  $contact->from_name = $_POST['name'];
  $contact->from_email = $_POST['email'];
  $contact->subject = $_POST['subject'];

  // Décommentez le code ci-dessous pour envoyer les e-mails par SMTP et indiquez vos identifiants SMTP.
  /*
  $contact->smtp = array(
    'host' => 'example.com',
    'username' => 'example',
    'password' => 'pass',
    'port' => '587'
  );
  */

  $contact->add_message( $_POST['name'], 'Expéditeur');
  $contact->add_message( $_POST['email'], 'E-mail');
  isset($_POST['phone']) && $contact->add_message($_POST['phone'], 'Téléphone');
  $contact->add_message( $_POST['message'], 'Message', 10);

  echo $contact->send();
?>
