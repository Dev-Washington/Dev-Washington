# Atualizar as linguagens

Execute `node scripts/update-languages.mjs` a partir deste repositório. `GH_TOKEN` é opcional e deve existir somente no ambiente; nunca coloque tokens em arquivos.

O script consulta os endpoints públicos de repositórios e linguagens do GitHub. A distribuição representa bytes de código classificados pelo GitHub, não linhas escritas pessoalmente, tempo de experiência ou nível de domínio. Dados privados não entram no gráfico. O resultado tem data explícita, porque é uma fotografia dos dados no momento da execução.

`assets/languages.json` registra o escopo e os valores públicos usados. Os ícones em `assets/icons` são do projeto [Devicon](https://github.com/devicons/devicon), sob a licença MIT incluída. As marcas pertencem aos respectivos titulares.
